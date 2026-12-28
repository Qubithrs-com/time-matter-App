export default function App() {
  return (
    <main>
      <section className="expense-section" aria-labelledby="expense-title">
        <div className="section-grid">
          <div className="text-column">
            <div className="text-content">
              <h3 id="expense-title">Make doing your expenses easy.</h3>
              <p>Make expenses a breeze for employees and managers with automated receipts, an AI-powered expense assistant, in-app travel bookings and itinerary changes. All in a five-star mobile app.</p>
              <div className="link-row">
                <a href="https://www.brex.com/product/spend-management">Explore Brex expense management&nbsp;<span className="arrow"><span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d="M7.72768 1.36255L12.7388 7.00009L7.72768 12.6376L6.8557 11.8625L10.6594 7.58343H1.16669V6.41676H10.6594L6.8557 2.13764L7.72768 1.36255Z" fill="currentColor"/></svg></span></span></a>
              </div>
            </div>
          </div>
          <div className="illustration"><img src="https://assets.21st.dev/42nd/studio/a9c308e84fbd46a90f0dfd8b750145f9cb566e3bc55cd4bb876bdfcf0a8e8032/assets/expense-illustration.webp" alt="Rideshare expense of $43, with an automated receipt and an In policy status." /></div>
        </div>
      </section>
    </main>
  );
}
