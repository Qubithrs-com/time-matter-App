import logos from './logos.json';

// The source's customer marks are informational, with no links or hover states.
export default function App() {
  return (
    <main>
      <section className="trusted-companies" aria-labelledby="trusted-heading">
        <div className="trusted-title">
          <h2 id="trusted-heading">Trusted by 35,000+ top companies.</h2>
        </div>
        <div className="trusted-marks">
          <div className="layout-grid">
            <div className="logo-grid">
              {logos.map((logo) => (
                <div className="company-mark" key={logo.file}>
                  <img src={`https://assets.21st.dev/42nd/studio/66b00e80cc8897407e85841e4de65fcab0844028eeba9028ba7b64d90edc81eb/assets/${logo.file}`} alt={logo.name.replace(/^HP-/, '').replace(/[-_]grey$/, '')} style={{width: logo.width, height: logo.height}} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
