const metrics = [
  { label: 'AI-powered automation', value: '756 hours', description: 'Average time saved per year by automating expenses and accounting' },
  { label: 'Manual work eliminated', value: '71%', description: 'of all expenses prepared on Brex are handled entirely by automations' },
  { label: 'Competitive treasury', value: 'Up to 3.91%†', description: 'Same-hour liquidity and built-in treasury that helps you make money' },
];

export default function App() {
  return <main>
    <section className="savings" aria-labelledby="savings-title">
      <header className="section-heading"><h2 id="savings-title">Save and earn more, only with Brex.</h2></header>
      <div className="metrics-area"><div className="metrics-grid">
        {metrics.map(metric => <article className="metric" key={metric.label}>
          <h3 className="metric-label">{metric.label}</h3>
          <p className="metric-value">{metric.value}</p>
          <p className="metric-description">{metric.description}</p>
        </article>)}
      </div></div>
      <footer className="section-disclaimer"><p>These metrics are based on internal metrics from March 2025. Past performance does not guarantee future results, which may vary.</p></footer>
    </section>
  </main>;
}
