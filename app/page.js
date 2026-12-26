

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <nav className="flex justify-between items-center border-b border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-blue-400">
          CloudWise
        </h1>
        <span className="text-sm text-slate-400">
          ABES Cloud Advisor
        </span>
      </nav>

      <section className="max-w-5xl mx-auto mt-20 text-center">
        <p className="text-blue-400 font-semibold mb-4">
          SMART CLOUD DECISION PLATFORM
        </p>

        <h2 className="text-5xl font-bold leading-tight">
          Make Better Cloud
          <br />
          Decisions with CloudWise
        </h2>

        <p className="text-slate-400 mt-6 text-lg">
          Compare cloud services, calculate costs and
          simulate auto-scaling for your workload.
        </p>

        <a
  href="/workload"
  className="mt-8 inline-block bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold"
>
  Get Started
</a>
      </section>

      <section className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-20">
        {[
          ["01", "Cloud Advisor", "Find the right cloud service and deployment model."],
          ["02", "Cost Calculator", "Compare monthly cloud infrastructure costs."],
          ["03", "Auto Scaling", "Simulate resource requirements over 24 hours."]
        ].map((item) => (
          <div key={item[0]} className="bg-slate-900 border border-slate-800 p-7 rounded-xl">
            <p className="text-blue-400 text-sm">{item[0]}</p>
            <h3 className="text-xl font-bold mt-4">{item[1]}</h3>
            <p className="text-slate-400 mt-3 text-sm">{item[2]}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
