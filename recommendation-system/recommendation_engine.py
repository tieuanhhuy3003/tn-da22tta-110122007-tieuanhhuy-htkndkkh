from math import log
from surprise import Dataset, Reader, SVD
from database import fetch_ratings, fetch_courses


class RecommendationEngine:
    def __init__(self):
        self.model = None
        self.trainset = None
        self._train_model()

    def _train_model(self):
        ratings = fetch_ratings()
        if not ratings:
            self.model = None
            self.trainset = None
            return

        data = [(r['user_id'], r['course_id'], r['rating']) for r in ratings]
        reader = Reader(rating_scale=(1, 5))
        dataset = Dataset.load_from_df(
            __import__('pandas').DataFrame(data, columns=['user_id', 'course_id', 'rating']),
            reader
        )
        trainset = dataset.build_full_trainset()
        model = SVD(n_factors=50, n_epochs=20, random_state=42)
        model.fit(trainset)
        self.model = model
        self.trainset = trainset

    def _popular_courses(self, limit=10):
        courses = fetch_courses()
        scored = []
        for c in courses:
            score = float(c['rating_avg']) + log(max(c['students_count'], 1))
            scored.append({
                'course_id': c['course_id'],
                'title': c['title'],
                'score': round(score, 3)
            })
        scored.sort(key=lambda x: x['score'], reverse=True)
        return scored[:limit]

    def get_recommendations(self, user_id, limit=10):
        ratings = fetch_ratings()
        user_history = [r for r in ratings if r['user_id'] == user_id]

        if not user_history or self.model is None:
            return self._popular_courses(limit)

        courses = fetch_courses()
        predictions = []
        for c in courses:
            pred = self.model.predict(user_id, c['course_id']).est
            predictions.append({
                'course_id': c['course_id'],
                'title': c['title'],
                'score': round(float(pred), 3)
            })
        predictions.sort(key=lambda x: x['score'], reverse=True)
        return predictions[:limit]
