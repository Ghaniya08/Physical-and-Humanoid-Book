import React from 'react';

export default function Citation({ id }) {
  return (
    <sup>
      <a href={`#ref-${id}`} id={`cite-${id}`} className="citation-link">
        [{id}]
      </a>
    </sup>
  );
}

export function Bibliography({ references }) {
  return (
    <div className="bibliography">
      <h2>References</h2>
      <ol>
        {references.map((ref) => (
          <li key={ref.id} id={`ref-${ref.id}`}>
            <a href={`#cite-${ref.id}`} className="back-ref">↑</a>{' '}
            {formatReference(ref)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function formatReference(ref) {
  const authors = ref.authors.join(', ');
  const year = ref.year;
  const title = ref.title;

  switch (ref.type) {
    case 'paper':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publication}.
          {ref.doi && (
            <> DOI: <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noopener noreferrer">{ref.doi}</a></>
          )}
          {!ref.doi && ref.url && (
            <> <a href={ref.url} target="_blank" rel="noopener noreferrer">Link</a></>
          )}
        </>
      );

    case 'documentation':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url} target="_blank" rel="noopener noreferrer">Link</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    case 'book':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publisher}.
          {ref.isbn && <> ISBN: {ref.isbn}</>}
        </>
      );

    case 'website':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.url}</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    default:
      return `${authors} (${year}). ${title}.`;
  }
}
