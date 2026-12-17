import { useState } from 'react';
import { formatRelativeTime } from '../utils/formatters.js';

const NEWS_CATEGORIES = ['All', 'Global economy', 'Crypto currency', 'Foreign exchange'];

function getCategoryStyle(category) {
  if (category === 'Crypto currency') {
    return { bg: '#fff4e5', color: '#d97706', icon: 'bi-currency-bitcoin' };
  }
  if (category === 'Foreign exchange') {
    return { bg: '#ecfdf5', color: '#059669', icon: 'bi-currency-euro' };
  }
  return { bg: '#eef2ff', color: '#1e40af', icon: 'bi-globe2' };
}

export default function NewsFeed({ newsData, compact = false, onViewNews }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const articles = Array.isArray(newsData?.articles) ? newsData.articles : [];
  const visibleArticles = compact
    ? articles.slice(0, 2)
    : articles.filter((item) => selectedCategory === 'All' || item.category === selectedCategory);

  return (
    <div className="card ft-card p-4 h-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <span className="ft-section-icon">
            <i className="bi bi-newspaper"></i>
          </span>
          <div>
            <h6 className="fw-bold mb-0">Financial News</h6>
            <p className="text-muted ft-xs mb-0">Public RSS feed headlines</p>
          </div>
        </div>

        {compact ? (
          <button
            type="button"
            className="btn btn-link btn-sm text-primary text-decoration-none p-0 fw-semibold"
            onClick={onViewNews}
          >
            All news <i className="bi bi-arrow-right ms-1"></i>
          </button>
        ) : (
          <div className="d-flex flex-wrap gap-1">
            {NEWS_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`btn btn-sm ${
                  selectedCategory === category ? 'btn-primary ft-primary-btn' : 'btn-outline-secondary'
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="list-group list-group-flush">
        {visibleArticles.length === 0 ? (
          <div className="text-center text-muted py-4 small">No headlines available for this category.</div>
        ) : (
          visibleArticles.map((article) => {
            const catStyle = getCategoryStyle(article.category);
            return (
              <a
                key={article.id || article.title}
                href={article.link || '#'}
                target={article.link && article.link.startsWith('http') ? '_blank' : undefined}
                rel={article.link && article.link.startsWith('http') ? 'noreferrer noopener' : undefined}
                className="list-group-item list-group-item-action px-0 py-3 d-flex justify-content-between align-items-center gap-3"
              >
                <div className="d-flex align-items-start gap-3">
                  <span
                    className="ft-news-thumb flex-shrink-0"
                    style={{ backgroundColor: catStyle.bg, color: catStyle.color }}
                  >
                    <i className={`bi ${catStyle.icon}`}></i>
                  </span>
                  <div>
                    <div className="ft-xs fw-bold text-uppercase text-muted mb-1">{article.category}</div>
                    <div className="fw-semibold text-dark small mb-1">{article.title}</div>
                    {!compact && article.summary && (
                      <p className="text-muted ft-xs mb-1">{article.summary}</p>
                    )}
                    <div className="ft-xs text-muted">
                      {article.source} &bull; {formatRelativeTime(article.pub_date)}
                    </div>
                  </div>
                </div>
                <span className="text-muted flex-shrink-0">
                  <i className="bi bi-arrow-up-right"></i>
                </span>
              </a>
            );
          })
        )}
      </div>

      <div className="pt-3 mt-auto border-top d-flex justify-content-between align-items-center ft-xs text-muted">
        <span>Sources: CNBC Finance &amp; Yahoo Finance RSS</span>
        <span>{newsData?.stale ? 'Sample / cached feed' : 'Live RSS feed'}</span>
      </div>
    </div>
  );
}
