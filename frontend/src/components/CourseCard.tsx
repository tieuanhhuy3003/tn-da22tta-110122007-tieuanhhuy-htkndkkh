import React from 'react';
import { Link } from 'react-router-dom';

interface CourseCardProps {
  course: any;
}

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full overflow-hidden">
      {course.image_url && (
        <img
          src={course.image_url}
          className="w-full h-44 object-cover"
          alt={course.title}
        />
      )}
      <div className="p-4 flex flex-col flex-grow">
        <h3 
          className="text-sm font-bold text-slate-800 line-clamp-2 mb-1 min-h-[40px]"
          title={course.title}
        >
          {course.title}
        </h3>
        
        <p className="text-xs text-slate-500 mb-1.5">
          {course.major_name || 'Chưa phân loại'} • Cấp độ: <span className="capitalize">{course.difficulty}</span>
        </p>

        <div className="flex items-center gap-1.5 text-xs text-slate-700 mb-1.5">
          <span className="text-amber-500">★</span>
          <span className="font-bold text-slate-800">{Number(course.rating_avg ?? 0).toFixed(1)}/5</span>
          <span className="text-slate-400">({Number(course.students_count ?? 0).toLocaleString()} học viên)</span>
        </div>

        {course.price !== undefined && (
          <p className="text-sm font-bold text-accent mb-3">
            {Number(course.price) === 0
              ? 'Miễn phí'
              : `${Number(course.price).toLocaleString('vi-VN')} VND`}
          </p>
        )}

        <Link
          to={`/courses/${course.course_id}`}
          className="mt-auto block w-full text-center bg-slate-900 hover:bg-accent text-white text-xs font-bold py-2 rounded-lg transition-colors duration-200"
        >
          Xem chi tiết →
        </Link>
      </div>
    </div>
  );
};

export default CourseCard;
