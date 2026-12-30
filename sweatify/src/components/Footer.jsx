import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="footer-logo">
            Sweat<span>ify</span>
          </div>
          <div className="footer-desc">
            Indonesia&apos;s #1 sports platform. Book courts and find playing partners in local communities — all in one.
          </div>
          <div className="footer-socials">
            <span className="social-pill">📸</span>
            <span className="social-pill">🐦</span>
            <span className="social-pill">🎵</span>
            <span className="social-pill">▶️</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          <Link to="/courts">Book Court</Link>
          <Link to="/communities">Community</Link>
        </div>

        <div className="footer-col">
          <h4>Support</h4>
          <Link to="/about">About &amp; Contact</Link>
        </div>

        <div className="footer-col">
          <h4>Legal</h4>
          <span>Terms &amp; Conditions</span>
          <span>Privacy Policy</span>
          <span>Cookie Policy</span>
          <span>Refund Policy</span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-copy">© 2026 Sweatify. All rights reserved.</div>
        {/* <div className="footer-badges">
          <div className="footer-badge">📲 App Store</div>
          <div className="footer-badge">🤖 Google Play</div>
        </div> */}
      </div>
    </footer>
  );
}