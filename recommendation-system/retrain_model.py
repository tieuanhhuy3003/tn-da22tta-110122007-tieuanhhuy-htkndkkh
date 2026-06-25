#!/usr/bin/env python3
"""
Script để retrain mô hình SVD Recommendation
Sử dụng: python retrain_model.py
"""

import logging
import sys
import os

# Cấu hình logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Thêm thư mục hiện tại vào path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from recommendation_service import recommendation_service


def main():
    """Main function để retrain mô hình"""
    logger.info("=" * 50)
    logger.info("🚀 Starting Model Retraining")
    logger.info("=" * 50)
    
    try:
        # Fetch dữ liệu từ database
        logger.info("📊 Fetching ratings data from database...")
        ratings_count = recommendation_service.fetch_ratings_data().shape[0]
        logger.info(f"   ✅ Loaded {ratings_count} ratings")
        
        # Train mô hình
        logger.info("\n🤖 Training SVD model...")
        logger.info("   Parameters: n_factors=50, n_epochs=20, lr_all=0.005")
        
        success = recommendation_service.train_model()
        
        if success:
            logger.info("   ✅ Model training completed successfully")
            logger.info(f"   📦 Model saved to: {recommendation_service.model_path}")
            
            logger.info("\n" + "=" * 50)
            logger.info("✅ Retraining SUCCESSFUL")
            logger.info("=" * 50)
            return 0
        else:
            logger.warning("⚠️ Model training completed with warnings")
            return 1
    
    except Exception as err:
        logger.error(f"\n❌ ERROR during retraining: {err}")
        logger.exception(err)
        logger.info("=" * 50)
        logger.info("❌ Retraining FAILED")
        logger.info("=" * 50)
        return 1


if __name__ == '__main__':
    exit_code = main()
    sys.exit(exit_code)
