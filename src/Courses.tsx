import React, { useEffect, useState, useMemo } from 'react';
import { addPropertyControls, ControlType } from 'framer';

interface Course {
  courseName: string;
  courseCode: string;
  description: string;
  mainCategory: string;
  shortCourse: string;
  courseType: string;
  pricePaise: number;
  priceUsdCents: number;
  mangoId: string;
  refundable: boolean;
}

type Status = 'loading' | 'error' | 'empty' | 'success';
type SortOrder = 'none' | 'asc' | 'desc';

interface CoursesProps {
  gridGap?: number;
  cardRadius?: number;
}

export default function Courses({ gridGap = 24, cardRadius = 12 }: CoursesProps) {
  const [status, setStatus] = useState<Status>('loading');
  const [courses, setCourses] = useState<Course[]>([]);
  const [country, setCountry] = useState<'IN' | 'US' | null>(null);

  // Bonus: Search & Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');

  const fetchData = async () => {
    setStatus('loading');
    
    try {
      const [coursesResult, countryResult] = await Promise.allSettled([
        fetch('https://syncsphere-hiv6.onrender.com/assignment/course-data').then(res => {
          if (!res.ok) throw new Error('Course API failed');
          return res.json();
        }),
        fetch('https://syncsphere-hiv6.onrender.com/assignment/country-code').then(res => {
          if (!res.ok) throw new Error('Country API failed');
          return res.json();
        })
      ]);

      if (coursesResult.status === 'rejected') {
        setStatus('error');
        return;
      }

      const fetchedCourses = coursesResult.value;

      if (!Array.isArray(fetchedCourses) || fetchedCourses.length === 0) {
        setStatus('empty');
        return;
      }

      setCourses(fetchedCourses);

      if (countryResult.status === 'fulfilled') {
        setCountry(countryResult.value.country_code);
      } else {
        setCountry(null);
      }

      setStatus('success');
    } catch (error) {
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatPrice = (course: Course) => {
    if (country === 'IN') {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
        .format(course.pricePaise / 100);
    }
    if (country === 'US') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
        .format(course.priceUsdCents / 100);
    }
    return 'Price unavailable';
  };

  // Bonus: Derived state for filtering and sorting
  const processedCourses = useMemo(() => {
    let result = [...courses];

    if (searchQuery.trim() !== '') {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        c => c.courseName.toLowerCase().includes(lowerQuery) || 
             c.description.toLowerCase().includes(lowerQuery) ||
             c.mainCategory.toLowerCase().includes(lowerQuery)
      );
    }

    if (sortOrder === 'asc') {
      // Sorting by cents gives the same relative order as paise
      result.sort((a, b) => a.priceUsdCents - b.priceUsdCents);
    } else if (sortOrder === 'desc') {
      result.sort((a, b) => b.priceUsdCents - a.priceUsdCents);
    }

    return result;
  }, [courses, searchQuery, sortOrder]);

  if (status === 'loading') {
    return (
      <div className="courses-grid" style={{ gap: gridGap }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div 
            key={i} 
            className="course-card skeleton-card" 
            style={{ borderRadius: cardRadius }}
          ></div>
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="courses-error-state" style={{ borderRadius: cardRadius }}>
        <h3>Unable to load courses</h3>
        <p>We're having trouble connecting to our servers.</p>
        <button className="hero-cta" onClick={fetchData}>Try Again</button>
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <div className="courses-empty-state" style={{ borderRadius: cardRadius }}>
        <h3>No courses found</h3>
        <p>Check back later for new content.</p>
      </div>
    );
  }

  return (
    <div className="courses-container">
      {/* Search & Sort Header */}
      <div className="courses-controls">
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search courses..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select 
          className="sort-select" 
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as SortOrder)}
        >
          <option value="none">Sort by Price</option>
          <option value="asc">Low to High</option>
          <option value="desc">High to Low</option>
        </select>
      </div>

      {/* Grid */}
      <div className="courses-grid" style={{ gap: gridGap }}>
        {processedCourses.map((course) => (
          <div 
            key={course.courseCode} 
            className="course-card" 
            style={{ borderRadius: cardRadius }}
          >
            <div className="course-card-header">
              <span className="course-category">{course.mainCategory}</span>
              {course.refundable && (
                <span className="course-badge-refundable">Refundable</span>
              )}
            </div>
            <h3 className="course-title">{course.courseName}</h3>
            <p className="course-description">{course.description}</p>
            <div className="course-price">{formatPrice(course)}</div>
          </div>
        ))}
      </div>

      {/* Empty Filter State */}
      {processedCourses.length === 0 && (
        <div className="courses-no-results" style={{ borderRadius: cardRadius }}>
          No courses match your search.
        </div>
      )}
    </div>
  );
}

// Framer Property Controls
addPropertyControls(Courses, {
  gridGap: {
    type: ControlType.Number,
    title: "Grid Gap",
    defaultValue: 24,
    min: 8,
    max: 64,
  },
  cardRadius: {
    type: ControlType.Number,
    title: "Corner Radius",
    defaultValue: 12,
    min: 0,
    max: 32,
  }
});
