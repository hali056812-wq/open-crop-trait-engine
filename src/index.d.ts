export type CropType = "Corn" | "Soybean" | "Wheat";
export type NitrogenRisk = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface ReflectanceInput {
  cropType: CropType;
  redMean: number;
  redEdgeMean: number;
  nirMean: number;
  ndreSlope?: number;
}

export interface CropTraits {
  cropType: CropType;
  chlorophyllContent: number;
  nitrogenMassPercent: number;
  vmax: number;
  nitrogenRisk: NitrogenRisk;
  modelConfidence: {
    chlorophyll: number;
    nitrogen: number;
    vmax: number;
  };
  warnings: string[];
}

export interface VegetationIndices {
  ndvi: number | null;
  ndre: number | null;
}

export interface CropTraitsWithIndices extends CropTraits {
  indices: VegetationIndices;
}

export const SUPPORTED_CROPS: CropType[];
export function calculateIndices(input: ReflectanceInput): VegetationIndices;
export function estimateCropTraits(input: ReflectanceInput): CropTraits;
export function estimateCropTraitsFromBands(input: ReflectanceInput): CropTraitsWithIndices;
