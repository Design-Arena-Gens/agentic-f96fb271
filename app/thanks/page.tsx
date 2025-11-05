export default function ThanksPage() {
  return (
    <div className="card">
      <h2 className="section-title">Shukriya! Thank you.</h2>
      <p>Your response has been recorded.</p>
      <div className="actions" style={{marginTop:16}}>
        <a className="button" href="/">Back to Home</a>
        <a className="link" href="/admin">View Admin Dashboard</a>
      </div>
    </div>
  );
}
