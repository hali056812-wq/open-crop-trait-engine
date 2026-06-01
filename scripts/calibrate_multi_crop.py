"""Calibrate crop chlorophyll models with PROSAIL simulations.

This script intentionally contains no service credentials and no private field
data. It regenerates the transparent slope/intercept weights in
models/crop_model_weights.json from synthetic radiative transfer simulations.

Optional dependencies:
    pip install numpy scipy prosail
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from scipy import stats

try:
    import prosail
except ImportError as exc:  # pragma: no cover - user environment dependent
    raise SystemExit(
        "Missing optional dependency 'prosail'. Install with: pip install prosail"
    ) from exc


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "models" / "crop_model_weights.json"


CROPS = {
    "Corn": {
        "n_range": (1.0, 1.5),
        "lidfa": -1.0,
        "cab_range": (10, 90),
        "lai_range": (0.5, 7.0),
    },
    "Soybean": {
        "n_range": (1.5, 2.5),
        "lidfa": -1.0,
        "cab_range": (10, 90),
        "lai_range": (0.5, 7.0),
    },
    "Wheat": {
        "n_range": (1.0, 2.0),
        "lidfa": -1.0,
        "cab_range": (10, 80),
        "lai_range": (0.5, 7.0),
    },
}


def simulate_crop(crop_name: str, params: dict[str, object], n_sims: int, rng):
    reflectance_b05 = []
    chlorophyll = []

    n_vals = rng.uniform(*params["n_range"], n_sims)
    cab_vals = rng.uniform(*params["cab_range"], n_sims)
    lai_vals = rng.uniform(*params["lai_range"], n_sims)
    cw_vals = rng.uniform(0.005, 0.02, n_sims)
    cm_vals = rng.uniform(0.005, 0.015, n_sims)
    tts_vals = rng.uniform(30, 60, n_sims)
    rsoil_vals = rng.uniform(0.5, 1.5, n_sims)
    psoil_vals = rng.uniform(0.0, 1.0, n_sims)

    for i in range(n_sims):
        refl = prosail.run_prosail(
            n=n_vals[i],
            cab=cab_vals[i],
            car=8.0,
            cbrown=0.0,
            cw=cw_vals[i],
            cm=cm_vals[i],
            lai=lai_vals[i],
            lidfa=params["lidfa"],
            lidfb=0.0,
            hspot=0.01,
            tts=tts_vals[i],
            tto=0.0,
            psi=0.0,
            rsoil=rsoil_vals[i],
            psoil=psoil_vals[i],
        )

        # PROSAIL output starts at 400 nm. Sentinel-2 B05 is centered at 705 nm.
        reflectance_b05.append(float(refl[305]))
        chlorophyll.append(float(cab_vals[i]))

    slope, intercept, r_value, _p_value, _std_err = stats.linregress(
        reflectance_b05, chlorophyll
    )

    return {
        "slope": slope,
        "intercept": intercept,
        "r2": r_value**2,
    }


def calibrate(n_sims: int, seed: int):
    rng = np.random.default_rng(seed)
    return {
        crop_name: simulate_crop(crop_name, params, n_sims, rng)
        for crop_name, params in CROPS.items()
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--simulations", type=int, default=10_000)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    weights = calibrate(args.simulations, args.seed)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(weights, indent=2) + "\n")
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
