import { Type } from "@google/genai";

export interface AnimalIdentification {
  id: string;
  imageUrl: string;
  timestamp: number;
  results: IdentificationResult[];
  isFavorite: boolean;
}

export interface IdentificationResult {
  commonName: string;
  scientificName: string;
  classification: {
    kingdom: string;
    phylum: string;
    class: string;
    order: string;
    family: string;
    genus: string;
  };
  confidence: number;
  description: string;
  conservationStatus: string;
  habitat: string;
  diet: string;
  funFacts: string[];
}

export const IdentificationSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      commonName: { type: Type.STRING, description: "Common name of the animal" },
      scientificName: { type: Type.STRING, description: "Scientific name (Latin)" },
      classification: {
        type: Type.OBJECT,
        properties: {
          kingdom: { type: Type.STRING },
          phylum: { type: Type.STRING },
          class: { type: Type.STRING },
          order: { type: Type.STRING },
          family: { type: Type.STRING },
          genus: { type: Type.STRING },
        },
        required: ["kingdom", "phylum", "class", "order", "family", "genus"],
      },
      confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
      description: { type: Type.STRING, description: "Brief morphological description" },
      conservationStatus: { type: Type.STRING, description: "IUCN status (e.g., Least Concern, Endangered)" },
      habitat: { type: Type.STRING, description: "Natural habitat description" },
      diet: { type: Type.STRING, description: "Dietary habits" },
      funFacts: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "3-5 interesting trivia facts",
      },
    },
    required: ["commonName", "scientificName", "classification", "confidence", "description", "conservationStatus", "habitat", "diet", "funFacts"],
  },
};
