function Arrow(){return <span className="arrow"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M7.72768 1.36255L12.7388 7.00009L7.72768 12.6376L6.8557 11.8625L10.6594 7.58343H1.16669V6.41676H10.6594L6.8557 2.13764L7.72768 1.36255Z" fill="currentColor"/></svg></span>}
export default function App(){return <main id="control-spending" aria-labelledby="section-title">
  <header className="intro">
    <h2 id="section-title">Supercharge your financial operations.</h2>
    <p>Maximize every resource with AI-powered controls, payments, and accounting.</p>
  </header>
  <section className="spend-row" aria-labelledby="spend-title">
    <div className="grid">
      <div className="illustration"><img src="https://assets.21st.dev/42nd/studio/d4833b26ffba5df0e3b2f248553ca9687ff39e67d94250420764954f484b01bb/assets/budget.webp" width="2000" height="1473" alt="Marketing offsite budget: $150k of $500k spent, in policy, with two approvers." /></div>
      <div className="copy-column"><div className="copy">
        <h3 id="spend-title">Control spend before it happens.</h3>
        <p>Set budgets and allocate spend limits with auto-enforced controls that empower employees to spend wisely. Track and adjust in real time to keep everyone on budget and maximize impact.</p>
        <a href="https://www.brex.com/product/credit-card">Explore Brex cards&nbsp;<Arrow/></a>
      </div></div>
    </div>
  </section>
</main>}
