"""
Standalone script to train the recommendation model
Run this periodically to update the model with new ratings
"""
import sys
import logging
from recommendation_engine import RecommendationEngine
from config import MODEL_PATH

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

if __name__ == '__main__':
    logger.info("Starting model training...")
    
    try:
        engine = RecommendationEngine(model_path=MODEL_PATH)
        logger.info(f"✓ Model trained and saved to {MODEL_PATH}")
        logger.info(f"✓ Training size: {engine.last_training_size} ratings")
    except Exception as e:
        logger.error(f"✗ Training failed: {e}")
        sys.exit(1)
