const products = [
  { title: 'Corporate cards', description: 'Spend smart globally with powerful cards and built-in controls.', path: 'credit-card' },
  { title: 'Expense management', description: 'Use AI to automate approvals and expense reports. Track in real time.', path: 'spend-management' },
  { title: 'Travel', description: 'Simplify global travel with in-app booking and management.', path: 'travel-expense-management' },
  { title: 'Bill pay', description: 'Save time with AI-powered invoice entry and payment automation.', path: 'bill-pay' },
  { title: 'Banking and treasury', description: 'Save, spend, and grow your cash with up to 3.91%† — from day one.', path: 'business-account' },
];
export default function App() {
  return (
    <main id="financial-overview" aria-labelledby="overview-heading">
      <header className="section-heading">
        <div className="heading-grid"><div className="heading-content">
          <h2 id="overview-heading">The card is just the start.</h2>
          <h3>Everything you need to boost spending power and control — and eliminate manual work.</h3>
        </div></div>
      </header>
      <div className="products-wrapper"><div className="products">
        {products.map((product, i) => (
          <a className="product-link" href={`https://www.brex.com/product/${product.path}`} key={product.path}>
            <article className="product-tile"><div className="tile-content">
              <img className="tile-background" src="https://assets.21st.dev/42nd/studio/3fe57555bd63e68e62fca3155c4e4e42560c5ede6cdee4400fb54468fe7ad562/assets/background.webp" alt="" />
              <div className="tile-copy"><h3>{product.title}</h3><h4>{product.description}</h4></div>
              <div className="tile-media"><img src={`https://assets.21st.dev/42nd/studio/3fe57555bd63e68e62fca3155c4e4e42560c5ede6cdee4400fb54468fe7ad562/assets/tile-${i + 1}.webp`} alt="" /></div>
            </div></article>
          </a>
        ))}
      </div></div>
    </main>
  );
}
