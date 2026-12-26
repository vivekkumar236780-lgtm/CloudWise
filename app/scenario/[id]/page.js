"use client";

import { useParams } from "next/navigation";
import { useEffect, useState ,Suspense} from "react";

function ScenarioContent() {
  const { id } = useParams();

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchScenario() {
      try {
        const response = await fetch(`/api/scenarios?id=${id}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Scenario not found");
        }

        setScenario(result.scenario);

      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchScenario();
  }, [id]);

  if (loading) {
    return <p className="p-8">Loading scenario...</p>;
  }

  if (error) {
    return <p className="p-8 text-red-500">{error}</p>;
  }
  const recommendation = scenario.scenario_data.recommendation;
const costs = recommendation?.costs || {};

const costLabels = {
  iaas: "IaaS",
  paas: "PaaS",
  saas: "SaaS",
  reserved: "Reserved",
  onPremise: "On-Premise"
};

const costEntries = Object.entries(costs);

const lowestCost = costEntries.length > 0
  ? Math.min(...costEntries.map(([key, value]) => Number(value?.total) || Infinity))
  : null;

  return (
  <main className="min-h-screen bg-slate-950 text-white p-8">
    <div className="max-w-4xl mx-auto">

      <div className="mb-8">
        <p className="text-blue-400 font-semibold mb-2">
          CLOUDWISE | SHARED SCENARIO
        </p>

        <h1 className="text-3xl font-bold mb-2">
          {scenario.scenario_name}
        </h1>

        <p className="text-slate-400">
          Read-only workload configuration and cloud recommendations.
        </p>
      </div>

      {/* Workload Overview */}
      <section className="bg-slate-900 p-6 rounded-xl mb-6">
        <h2 className="text-xl font-bold text-blue-400 mb-5">
          Workload Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="bg-slate-800 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Users</p>
            <p className="text-2xl font-bold">
              {scenario.scenario_data.users}
            </p>
          </div>

          <div className="bg-slate-800 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Storage (GB)</p>
            <p className="text-2xl font-bold">
              {scenario.scenario_data.storage}
            </p>
          </div>

          <div className="bg-slate-800 p-4 rounded-lg">
            <p className="text-slate-400 text-sm">Data Output (GB)</p>
            <p className="text-2xl font-bold">
              {scenario.scenario_data.dataOut}
            </p>
          </div>

        </div>
      </section>

      {/* Workload Configuration */}
      <section className="bg-slate-900 p-6 rounded-xl mb-6">
        <h2 className="text-xl font-bold text-blue-400 mb-5">
          Workload Configuration
        </h2>

        <div className="space-y-4 text-slate-300">

          <p>
            <span className="text-white font-semibold">Traffic Type:</span>{" "}
            {scenario.scenario_data.traffic}
          </p>

          <p>
            <span className="text-white font-semibold">Application Type:</span>{" "}
            {scenario.scenario_data.applicationType}
          </p>

          <p>
            <span className="text-white font-semibold">OS Control:</span>{" "}
            {scenario.scenario_data.osControl}
          </p>

          <p>
            <span className="text-white font-semibold">Campus Data:</span>{" "}
            {scenario.scenario_data.campusData}
          </p>

          <p>
            <span className="text-white font-semibold">Shared Cloud:</span>{" "}
            {scenario.scenario_data.sharedCloud}
          </p>

        </div>
      </section>

      {/* Traffic Pattern */}
      <section className="bg-slate-900 p-6 rounded-xl mb-6">
        <h2 className="text-xl font-bold text-blue-400 mb-4">
          Traffic Pattern
        </h2>

        <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
          {scenario.scenario_data.trafficCurve?.map((value, index) => (
            <div key={index} className="bg-slate-800 p-3 rounded-lg text-center">
              <p className="text-slate-400 text-xs">
                Hour {index + 1}
              </p>
              <p className="font-bold text-lg">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cloud Recommendations */}
      {/* Cloud Recommendations */}
<section className="bg-slate-900 p-6 rounded-xl mb-6">

  <h2 className="text-xl font-bold text-blue-400 mb-5">
    Cloud Recommendations
  </h2>

  {recommendation ? (

    <div className="space-y-6">

      {/* Service and Deployment Models */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-slate-400 text-sm">
            Recommended Service Model
          </p>

          <p className="text-xl font-bold text-green-400 mt-2">
            {recommendation.serviceModel || "Not available"}
          </p>
        </div>

        <div className="bg-slate-800 p-4 rounded-lg">
          <p className="text-slate-400 text-sm">
            Recommended Deployment Model
          </p>

          <p className="text-xl font-bold text-green-400 mt-2">
            {recommendation.deploymentModel || "Not available"}
          </p>
        </div>

      </div>

      {/* Monthly Cost Comparison */}
      <div>

        <h3 className="text-lg font-semibold mb-4">
          Monthly Cost Comparison
        </h3>

        {costEntries.length > 0 ? (

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {costEntries.map(([key, value]) => (

              <div
                key={key}
                className="bg-slate-800 p-4 rounded-lg border border-slate-700"
              >

                <h4 className="text-blue-400 font-semibold">
                  {costLabels[key] || key}
                </h4>

                <p className="text-2xl font-bold mt-2">
                  ₹{Number(value?.total || 0).toFixed(2)}
                </p>

                <p className="text-slate-400 text-xs mt-1">
                  Estimated monthly cost
                </p>

                {Number(value?.total) === lowestCost && (
                  <p className="text-green-400 text-sm font-semibold mt-3">
                    Lowest Cost
                  </p>
                )}

                <div className="border-t border-slate-700 mt-4 pt-3 space-y-2 text-sm">

                  {value?.compute != null && (
                    <p className="flex justify-between">
                      <span className="text-slate-400">Compute</span>
                      <span>₹{Number(value.compute).toFixed(2)}</span>
                    </p>
                  )}

                  {value?.storage != null && (
                    <p className="flex justify-between">
                      <span className="text-slate-400">Storage</span>
                      <span>₹{Number(value.storage).toFixed(2)}</span>
                    </p>
                  )}

                  {value?.transfer != null && (
                    <p className="flex justify-between">
                      <span className="text-slate-400">Data Transfer</span>
                      <span>₹{Number(value.transfer).toFixed(2)}</span>
                    </p>
                  )}

                </div>

              </div>

            ))}

          </div>

        ) : (

          <p className="text-slate-400">
            No cost comparison available.
          </p>

        )}

      </div>

    </div>

  ) : (

    <p className="text-slate-400">
      No cloud recommendation was saved with this scenario.
    </p>

  )}

</section>
      <p className="text-center text-slate-500 text-sm mt-8">
        This is a read-only shared scenario. Editing is disabled.
      </p>

    </div>
  </main>
);
}
export default function ScenarioPage() {
  return (
    <Suspense fallback={<p className="p-8 text-white">Loading scenario...</p>}>
      <ScenarioContent />
    </Suspense>
  );
}