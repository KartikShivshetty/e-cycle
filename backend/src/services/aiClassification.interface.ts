/**
 * E-Cycle AI Classification Architecture & Interface
 * 
 * DESIGN SPECIFICATION:
 * This interface defines the contract for future AI-powered vision model inference.
 * For the initial MVP, classification is strictly manual, as outlined in the project specification.
 * This decoupled service layer enables plug-and-play integration of locally hosted vision models
 * (e.g., LLaVA, YOLOv8-Waste, or cloud vision APIs) without altering business logic or database schemas.
 */

export interface AIImageClassificationInput {
  imagePath: string;
  mimeType: string;
  fileSizeBytes: number;
}

export interface AIHazardAnalysis {
  hazardIdentified: boolean;
  hazardType?: 'lithium_swelling' | 'crt_vacuum' | 'mercury_fluorescent' | 'none';
  hazardSeverity: 'none' | 'low' | 'moderate' | 'critical';
  precautionaryNotes: string[];
}

export interface AIClassificationResult {
  isMockOrFuture: true;
  modelVersion: string;
  predictedDeviceName: string;
  predictedCategoryId: number;
  confidenceScore: number; // 0.0 to 1.0
  detectedComponents: string[];
  hazardAnalysis: AIHazardAnalysis;
  userConfirmationRequired: true;
  disclaimer: string;
}

export interface IAIClassificationService {
  /**
   * Analyzes an uploaded electronic waste image and returns prospective classifications.
   * NOTE: In the MVP, this returns a documented deferred contract indicating manual verification is active.
   */
  classifyWasteImage(input: AIImageClassificationInput): Promise<AIClassificationResult>;
}

export class DeferredAIClassificationService implements IAIClassificationService {
  private readonly modelName = 'E-Cycle Vision Classifier (Scheduled for v2.0)';

  async classifyWasteImage(input: AIImageClassificationInput): Promise<AIClassificationResult> {
    // Transparent future integration placeholder — DOES NOT fake inference!
    return {
      isMockOrFuture: true,
      modelVersion: this.modelName,
      predictedDeviceName: 'Awaiting User Manual Classification',
      predictedCategoryId: 1,
      confidenceScore: 0.0,
      detectedComponents: ['Component identification active via manual selection'],
      hazardAnalysis: {
        hazardIdentified: false,
        hazardSeverity: 'none',
        precautionaryNotes: [
          'Precautionary safety guidance is dynamically populated based on user-selected category and device condition.',
        ],
      },
      userConfirmationRequired: true,
      disclaimer:
        'AI classification module interface registered. Current MVP relies on verified user input and structured safety guidelines.',
    };
  }
}

export const aiClassificationService = new DeferredAIClassificationService();
