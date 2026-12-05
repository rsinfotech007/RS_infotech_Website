import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";

function ComingSoon() {
  return (
    <main className="coming-soon">
      <Helmet>
        <title>Client Portal Coming Soon | R&S Info Tech</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <h1>Client Portal Coming Soon</h1>
      <p>We're still building client login. Please check back later.</p>
      <Link to="/">Back to Home</Link>
    </main>
  );
}

export default ComingSoon;
