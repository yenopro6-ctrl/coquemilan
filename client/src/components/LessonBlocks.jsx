export default function LessonBlocks({ blocks = [] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case 'lead':
            return (
              <p key={key} className="block-lead">
                {block.text}
              </p>
            );
          case 'heading':
            return (
              <h2 key={key} className="block-heading">
                {block.text}
              </h2>
            );
          case 'text':
            return (
              <p key={key} className="block-text">
                {block.text}
              </p>
            );
          case 'list':
            return (
              <ul key={key} className="block-list">
                {(block.items || []).map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`}>{item}</li>
                ))}
              </ul>
            );
          case 'callout':
            return (
              <aside key={key} className="block-callout">
                {block.title && <strong>{block.title}</strong>}
                <p>{block.text}</p>
              </aside>
            );
          case 'code':
            return (
              <figure key={key} className="block-code">
                <figcaption>{block.lang || 'code'}</figcaption>
                <pre>
                  <code>{block.code}</code>
                </pre>
              </figure>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
