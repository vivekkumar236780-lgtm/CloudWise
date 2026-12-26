

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cloudRates } from "../config/cloudRates";

const trafficTemplates = {
  college: [
    10, 8, 6, 5, 5, 8, 20, 45, 70, 85, 90, 80,
    60, 55, 65, 75, 90, 70, 50, 35, 25, 20, 15, 10
  ],

  food: [
    5, 3, 2, 2, 4, 10, 25, 35, 30, 20, 18, 25,
    45, 55, 40, 30, 35, 65, 90, 100, 75, 40, 20, 10
  ],

  shopping: [
    8, 5, 4, 3, 5, 12, 25, 40, 55, 60, 65, 70,
    75, 80, 85, 90, 95, 100, 90, 75, 55, 35, 20, 12
  ]
};

export default function WorkloadPage() {
  const [users, setUsers] = useState(100);
  const [traffic, setTraffic] = useState("college");
  const [storage, setStorage] = useState(100);
  const [dataOut, setDataOut] = useState(50);
  const [osControl, setOsControl] = useState("no");
  const [campusData, setCampusData] = useState("no");

  const [trafficCurve, setTrafficCurve] = useState(
    trafficTemplates.college
  );

  const [customTraffic, setCustomTraffic] = useState("");
  const [error, setError] = useState("");
  const [applicationType, setApplicationType] = useState("own");
  const [sharedCloud, setSharedCloud] = useState("no");
  const [recommendation, setRecommendation] = useState(null);
  // Saved Workload Scenarios
const [scenarioName, setScenarioName] = useState("");
// Scenario Comparison
const [compareScenarioA, setCompareScenarioA] = useState("");
const [compareScenarioB, setCompareScenarioB] = useState("");
const [savedScenarios, setSavedScenarios] = useState(() => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("cloudwiseScenarios");
    return stored ? JSON.parse(stored) : [];
  }

  return [];
});

useEffect(() => {
  async function fetchScenarios() {
    try {
      const response = await fetch("/api/scenarios");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch scenarios");
      }

      const scenarios = result.scenarios.map((item) => ({
        ...item.scenario_data,
        id: item.id,
        name: item.scenario_name
      }));

      setSavedScenarios(scenarios);

      localStorage.setItem(
        "cloudwiseScenarios",
        JSON.stringify(scenarios)
      );

    } catch (error) {
      console.error("Fetch scenarios error:", error);
    }
  }

  fetchScenarios();
}, []);


  function handleCustomTraffic(value) {
    setCustomTraffic(value);
    setError("");

    const values = value.split(",").map(v => v.trim());

    if (values.length !== 24) {
      setError("Please enter exactly 24 traffic values.");
      return;
    }

    if (
      values.some(
        v => v === "" || !Number.isFinite(Number(v)) || Number(v) < 0
      )
    ) {
      setError("Enter only valid non-negative numbers.");
      return;
    }

    setTrafficCurve(values.map(Number));
  }

  function handleTrafficChange(value) {
    setTraffic(value);
    setError("");

    if (value !== "custom") {
      setTrafficCurve(trafficTemplates[value]);
    }
  }
  // Save Scenario

async function saveScenario() {
  if (!scenarioName.trim()) {
    alert("Please enter a scenario name.");
    return;
  }

  const scenario = {
    users,
    traffic,
    trafficCurve,
    customTraffic,
    storage,
    dataOut,
    osControl,
    campusData,
    applicationType,
    sharedCloud,
    recommendation
  };

  try {
    const response = await fetch("/api/scenarios", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        scenarioName: scenarioName.trim(),
        scenarioData: scenario
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to save scenario");
    }

    const savedScenario = {
      ...result.scenario.scenario_data,
      id: result.scenario.id,
      name: result.scenario.scenario_name
    };

    const updatedScenarios = [
      ...savedScenarios,
      savedScenario
    ];

    localStorage.setItem(
      "cloudwiseScenarios",
      JSON.stringify(updatedScenarios)
    );

    setSavedScenarios(updatedScenarios);
    setScenarioName("");

    alert("Scenario saved successfully!");

  } catch (error) {
    console.error("Save scenario error:", error);
    alert("Could not save scenario. Please try again.");
  }
}


// Delete Scenario
async function deleteScenario(id) {
  try {
    const response = await fetch("/api/scenarios", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ id })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to delete scenario");
    }

    const updatedScenarios = savedScenarios.filter(
      scenario => scenario.id !== id
    );

    localStorage.setItem(
      "cloudwiseScenarios",
      JSON.stringify(updatedScenarios)
    );

    setSavedScenarios(updatedScenarios);

    alert("Scenario deleted successfully!");

  } catch (error) {
    console.error("Delete scenario error:", error);
    alert("Could not delete scenario. Please try again.");
  }
}

async function shareScenario(id) {
  console.log("Share button clicked:", id);
  const shareUrl = `${window.location.origin}/scenario/${id}`;

  try {
    await navigator.clipboard.writeText(shareUrl);
    alert("Scenario link copied successfully!");
  } catch (error) {
    console.error("Share error:", error);
    alert("Could not copy scenario link.");
  }
}

// Load Scenario
function loadScenario(scenario) {
  setUsers(scenario.users);
  setTraffic(scenario.traffic);
  setTrafficCurve(scenario.trafficCurve);
  setCustomTraffic(scenario.customTraffic);
  setStorage(scenario.storage);
  setDataOut(scenario.dataOut);
  setOsControl(scenario.osControl);
  setCampusData(scenario.campusData);
  setApplicationType(scenario.applicationType);
  setSharedCloud(scenario.sharedCloud);

  setRecommendation(null);
  setError("");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


  
function handleSubmit() {
  if (
    !Number.isFinite(Number(users)) ||
    Number(users) < 1 ||
    !Number.isFinite(Number(storage)) ||
    Number(storage) < 0 ||
    !Number.isFinite(Number(dataOut)) ||
    Number(dataOut) < 0
  ) {
    alert("Please enter valid workload values.");
    return;
  }
  if (traffic === "custom") {
  const values = customTraffic.split(",").map(v => v.trim());

  if (
    values.length !== 24 ||
    values.some(
      v => v === "" || !Number.isFinite(Number(v)) || Number(v) < 0
    )
  ) {
    alert("Please enter exactly 24 valid traffic values.");
    return;
  }
}

  if (error) {
    alert(error);
    return;
  }

  let serviceModel;
  let serviceReason;

  // Service Model Recommendation
  if (applicationType === "ready") {
    serviceModel = "SaaS";
    serviceReason = "You want to use ready-made cloud software without managing the application infrastructure.";
  } else if (osControl === "yes") {
    serviceModel = "IaaS";
    serviceReason = "You need OS-level control and flexibility to manage your infrastructure.";
  } else {
    serviceModel = "PaaS";
    serviceReason = "You want to build and deploy your own application without managing the operating system.";
  }

  let deploymentModel;
  let deploymentReason;

  // Deployment Model Recommendation
  if (sharedCloud === "yes") {
    deploymentModel = "Community Cloud";
    deploymentReason = "Your infrastructure is shared by multiple institutions with common requirements.";
  } else if (campusData === "yes") {
    deploymentModel = "Private Cloud";
    deploymentReason = "Your data must remain within the campus environment.";
  } else {
    deploymentModel = "Public Cloud";
    deploymentReason = "Your workload can use publicly available cloud infrastructure.";
  }

  // Monthly Cost Calculation

  const peakTraffic = Math.max(...trafficCurve);

  // Find the cheapest IaaS configuration for peak traffic
  const iaasOptions = Object.entries(cloudRates.iaas).map(
    ([size, details]) => {
      const instances = Math.max(
        cloudRates.minimumInstances,
        Math.ceil(
          peakTraffic /
          (details.capacity * cloudRates.targetUtilisation)
        )
      );

      return {
        size,
        instances,
        hourlyCost: instances * details.hourly
      };
    }
  );

  const bestIaaS = iaasOptions.reduce(
    (best, current) =>
      current.hourlyCost < best.hourlyCost ? current : best
  );

  const iaasCompute =
    bestIaaS.hourlyCost * cloudRates.hoursPerMonth;

  const reservedCompute =
    iaasCompute * (1 - cloudRates.reservedDiscount);

  // PaaS scales according to hourly traffic
  const dailyPaaSCost = trafficCurve.reduce(
    (total, requests) => {
      const instances = Math.max(
        cloudRates.minimumInstances,
        Math.ceil(
          requests /
          (cloudRates.paas.capacity *
          cloudRates.targetUtilisation)
        )
      );

      return total + instances * cloudRates.paas.hourly;
    },
    0
  );

  const paasCompute =
    dailyPaaSCost * cloudRates.daysPerMonth;

  // SaaS and On-premise
  const saasCompute =
    Number(users) * cloudRates.saas.perUser;

  const onPremiseCompute =
    cloudRates.onPremise.serverCost /
    cloudRates.onPremise.months +
    cloudRates.onPremise.monthlyMaintenance;

  // Common additional costs
  const storageCost =
    Number(storage) * cloudRates.storagePerGB;

  const transferCost =
    Number(dataOut) * cloudRates.transferPerGB;

  // Complete cost breakdown
  const costs = {
    iaas: {
      compute: iaasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: iaasCompute + storageCost + transferCost,
      size: bestIaaS.size,
      instances: bestIaaS.instances
    },

    reserved: {
      compute: reservedCompute,
      storage: storageCost,
      transfer: transferCost,
      total: reservedCompute + storageCost + transferCost
    },

    paas: {
      compute: paasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: paasCompute + storageCost + transferCost
    },

    saas: {
      compute: saasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: saasCompute + storageCost + transferCost
    },

    onPremise: {
      compute: onPremiseCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onPremiseCompute + storageCost + transferCost
    }
  };

  // Elasticity Simulator

  const requiredInstances = trafficCurve.map(requests =>
    Math.max(
      cloudRates.minimumInstances,
      Math.ceil(
        requests /
        (cloudRates.paas.capacity *
          cloudRates.targetUtilisation)
      )
    )
  );

  // Fixed provisioning based on peak traffic
  const fixedInstances = Math.max(...requiredInstances);

  // Instances actually available with 1-hour scale-up delay
  

let actualInstances = [];

for (let hour = 0; hour < requiredInstances.length; hour++) {

  if (hour === 0) {
    actualInstances.push(cloudRates.minimumInstances);
  } else {
    const previous = actualInstances[hour - 1];
    const previousRequired = requiredInstances[hour - 1];

    const nextInstances =
      previousRequired > previous
        ? Math.min(previous + 1, previousRequired)
        : previous;

    actualInstances.push(nextInstances);
  }
}



  // Calculate SLA breach hours
  const slaBreachHours = requiredInstances
    .map((required, hour) => ({
      hour,
      required,
      available: actualInstances[hour]
    }))
    .filter(item => item.available < item.required);

  // Fixed and scaled monthly costs
  const fixedMonthlyCost =
    fixedInstances *
    cloudRates.paas.hourly *
    cloudRates.hoursPerMonth;

  const scaledMonthlyCost =
    actualInstances.reduce((total, instances) =>
      total + instances, 0
    ) *
    cloudRates.paas.hourly *
    cloudRates.daysPerMonth;

  // Over-provisioning waste percentage
  const requiredInstanceHours =
    requiredInstances.reduce((total, value) =>
      total + value, 0
    );

  const fixedInstanceHours = fixedInstances * 24;

  const overProvisioningWaste =
    ((fixedInstanceHours - requiredInstanceHours) /
      fixedInstanceHours) * 100;

  const moneySaved =
    fixedMonthlyCost - scaledMonthlyCost;

  const elasticity = {
    requiredInstances,
    actualInstances,
    fixedInstances,
    overProvisioningWaste,
    fixedMonthlyCost,
    scaledMonthlyCost,
    moneySaved,
    slaBreachHours
  };


  const workload = {
    users: Number(users),
    traffic,
    trafficCurve,
    storage: Number(storage),
    dataOut: Number(dataOut),
    osControl,
    campusData,
    applicationType,
    sharedCloud
  };

  const result = {
  serviceModel,
  serviceReason,
  deploymentModel,
  deploymentReason,
  workload,
  costs,
  elasticity
};

  setRecommendation(result);
}


  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-3xl mx-auto">

       <Link href="/" className="text-blue-400">
  ← Back to Home
</Link>

        <h1 className="text-3xl font-bold mt-8">
          Workload Configuration
        </h1>

        <p className="text-slate-400 mt-2">
          Enter your workload requirements to get cloud recommendations.
        </p>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-8 space-y-6">

          {/* Number of Users */}
          <div>
            <label className="block mb-2 font-medium">
              Expected Number of Users
            </label>

            <input
              type="number"
              min="1"
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            />
          </div>

          {/* Traffic Pattern */}
          <div>
            <label className="block mb-2 font-medium">
              24-Hour Traffic Pattern
            </label>

            <select
              value={traffic}
              onChange={(e) => handleTrafficChange(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            >
              <option value="college">College ERP</option>
              <option value="food">Food Delivery</option>
              <option value="shopping">Online Shopping</option>
              <option value="custom">Custom Traffic</option>
            </select>

            {traffic === "custom" && (
              <div className="mt-4">
                <label className="block mb-2 text-sm">
                  Enter 24 values separated by commas (req/s)
                </label>

                <textarea
                  value={customTraffic}
                  onChange={(e) => handleCustomTraffic(e.target.value)}
                  placeholder="10, 20, 30, 40, ..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                />

                <p className="text-xs text-slate-400 mt-2">
                  Enter exactly 24 non-negative numbers.
                </p>

                {error && (
                  <p className="text-red-400 text-sm mt-2">
                    {error}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4">
              {trafficCurve.map((value, index) => (
                <div
                  key={index}
                  className="bg-slate-800 rounded-lg p-2 text-center"
                >
                  <p className="text-xs text-slate-400">
                    {String(index).padStart(2, "0")}:00
                  </p>

                  <p className="font-bold text-blue-400">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Storage */}
          <div>
            <label className="block mb-2 font-medium">
              Storage Required (GB)
            </label>

            <input
              type="number"
              min="0"
              value={storage}
              onChange={(e) => setStorage(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            />
          </div>

          {/* Data Transfer */}
          <div>
            <label className="block mb-2 font-medium">
              Data Transfer Out (GB/month)
            </label>

            <input
              type="number"
              min="0"
              value={dataOut}
              onChange={(e) => setDataOut(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            />
          </div>

          {/* OS Control */}
          <div>
            <label className="block mb-2 font-medium">
              Do you need OS-level control?
            </label>

            <select
              value={osControl}
              onChange={(e) => setOsControl(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

          {/* Campus Data */}
          <div>
            <label className="block mb-2 font-medium">
              Must data stay on campus?
            </label>

            <select
              value={campusData}
              onChange={(e) => setCampusData(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>

{/* Application Type */}
<div>
  <label className="block mb-2 font-medium">
    What do you want to use the cloud for?
  </label>

  <select
    value={applicationType}
    onChange={(e) => setApplicationType(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
  >
    <option value="own">Build and deploy my own application</option>
    <option value="ready">Use ready-made cloud software</option>
  </select>
</div>

{/* Community Cloud */}
<div>
  <label className="block mb-2 font-medium">
    Is the cloud shared with multiple institutions?
  </label>

  <select
    value={sharedCloud}
    onChange={(e) => setSharedCloud(e.target.value)}
    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
  >
    <option value="no">No</option>
    <option value="yes">Yes</option>
  </select>
</div>


          {/* Submit */}
          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg p-3 font-semibold"
          >
            Submit Workload
          
          </button>

        </div>

        {/* Cloud Recommendation Result */}
        {recommendation && (
          <div className="mt-8 bg-slate-900 border border-blue-500 rounded-xl p-6">

            <h2 className="text-2xl font-bold text-blue-400">
              Your CloudWise Recommendation
            </h2>

            <div className="mt-6">
              <p className="text-slate-400 text-sm">
                Recommended Service Model
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {recommendation.serviceModel}
              </h3>

              <p className="text-slate-300 mt-2">
                {recommendation.serviceReason}
              </p>
            </div>

            <div className="border-t border-slate-700 my-6" />

            <div>
              <p className="text-slate-400 text-sm">
                Recommended Deployment Model
              </p>

              <h3 className="text-3xl font-bold mt-2">
                {recommendation.deploymentModel}
              </h3>

              <p className="text-slate-300 mt-2">
                {recommendation.deploymentReason}
              </p>
            </div>

          </div>
        )}

{/* Monthly Cost Comparison */}
{recommendation && (
  <div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl p-6">

    <h2 className="text-2xl font-bold text-blue-400">
      Monthly Cloud Cost Comparison
    </h2>

    <p className="text-slate-400 text-sm mt-2">
      Estimated cost for 30 days (720 hours)
    </p>

    <div className="overflow-x-auto mt-6">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-700 text-slate-400">
            <th className="p-3">Cloud Option</th>
            <th className="p-3">Compute</th>
            <th className="p-3">Storage</th>
            <th className="p-3">Transfer</th>
            <th className="p-3">Total</th>
          </tr>
        </thead>

        <tbody>
          {Object.entries(recommendation.costs).map(
            ([name, cost]) => (
              <tr key={name} className="border-b border-slate-800">
                <td className="p-3 capitalize">{name}</td>
                <td className="p-3">₹{cost.compute.toFixed(2)}</td>
                <td className="p-3">₹{cost.storage.toFixed(2)}</td>
                <td className="p-3">₹{cost.transfer.toFixed(2)}</td>
                <td className="p-3 font-bold text-blue-400">
                  ₹{cost.total.toFixed(2)}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>

  </div>
)}

{/* Elasticity Simulator */}
{recommendation && (
  <div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl p-6">

    <h2 className="text-2xl font-bold text-blue-400">
      Elasticity Simulator
    </h2>

    <p className="text-slate-400 mt-2 text-sm">
      Hourly instance requirements compared with actual
      instances available after scaling delay.
    </p>

    {/* Summary Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Fixed Instances
        </p>
        <h3 className="text-2xl font-bold mt-2">
          {recommendation.elasticity.fixedInstances}
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Over-provisioning Waste
        </p>
        <h3 className="text-2xl font-bold text-yellow-400 mt-2">
          {recommendation.elasticity.overProvisioningWaste.toFixed(2)}%
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Monthly Money Saved
        </p>
        <h3 className="text-2xl font-bold text-green-400 mt-2">
          ₹{recommendation.elasticity.moneySaved.toFixed(2)}
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          SLA Breach Hours
        </p>
        <h3 className="text-2xl font-bold text-red-400 mt-2">
          {recommendation.elasticity.slaBreachHours.length}
        </h3>
      </div>

    </div>

    {/* Instance Comparison */}
    <h3 className="text-lg font-semibold mt-8 mb-4">
      24-Hour Instance Comparison
    </h3>

    <div className="flex gap-4 text-xs text-slate-400 mb-4">
      <span>🔵 Required instances</span>
      <span>🟢 Available instances</span>
    </div>

    <div className="space-y-3">

      {recommendation.elasticity.requiredInstances.map(
        (required, hour) => {

          const available =
            recommendation.elasticity.actualInstances[hour];

          const maxValue = Math.max(
            recommendation.elasticity.fixedInstances,
            1
          );

          return (
            <div key={hour} className="bg-slate-800 p-3 rounded-lg">

              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">
                  {String(hour).padStart(2, "0")}:00
                </span>

                <span>
                  {available} / {required} instances
                </span>
              </div>

              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{
                    width: `${(required / maxValue) * 100}%`
                  }}
                />
              </div>

              <div className="h-2 bg-slate-700 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{
                    width: `${(available / maxValue) * 100}%`
                  }}
                />
              </div>

            </div>
          );
        }
      )}

    </div>

    {/* SLA Breaches */}
    <h3 className="text-lg font-semibold mt-8 mb-3">
      SLA Breach Details
    </h3>

    {recommendation.elasticity.slaBreachHours.length === 0 ? (
      <p className="text-green-400">
        No SLA breaches detected.
      </p>
    ) : (
      <div className="space-y-2">
        {recommendation.elasticity.slaBreachHours.map(
          item => (
            <p
              key={item.hour}
              className="text-red-400 text-sm bg-slate-800 p-3 rounded-lg"
            >
              {String(item.hour).padStart(2, "0")}:00 —
              Required: {item.required},
              Available: {item.available}
            </p>
          )
        )}
      </div>
    )}

  </div>
)}
{/* Elasticity Simulator */}
{recommendation && (
  <div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl p-6">

    <h2 className="text-2xl font-bold text-blue-400">
      Elasticity Simulator
    </h2>

    <p className="text-slate-400 mt-2 text-sm">
      Hourly instance requirements compared with actual
      instances available after scaling delay.
    </p>

    {/* Summary Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Fixed Instances
        </p>
        <h3 className="text-2xl font-bold mt-2">
          {recommendation.elasticity.fixedInstances}
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Over-provisioning Waste
        </p>
        <h3 className="text-2xl font-bold text-yellow-400 mt-2">
          {recommendation.elasticity.overProvisioningWaste.toFixed(2)}%
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          Monthly Money Saved
        </p>
        <h3 className="text-2xl font-bold text-green-400 mt-2">
          ₹{recommendation.elasticity.moneySaved.toFixed(2)}
        </h3>
      </div>

      <div className="bg-slate-800 rounded-lg p-4">
        <p className="text-slate-400 text-sm">
          SLA Breach Hours
        </p>
        <h3 className="text-2xl font-bold text-red-400 mt-2">
          {recommendation.elasticity.slaBreachHours.length}
        </h3>
      </div>

    </div>

    {/* Instance Comparison */}
    <h3 className="text-lg font-semibold mt-8 mb-4">
      24-Hour Instance Comparison
    </h3>

    <div className="flex gap-4 text-xs text-slate-400 mb-4">
      <span>🔵 Required instances</span>
      <span>🟢 Available instances</span>
    </div>

    <div className="space-y-3">

      {recommendation.elasticity.requiredInstances.map(
        (required, hour) => {

          const available =
            recommendation.elasticity.actualInstances[hour];

          const maxValue = Math.max(
            recommendation.elasticity.fixedInstances,
            1
          );

          return (
            <div key={hour} className="bg-slate-800 p-3 rounded-lg">

              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">
                  {String(hour).padStart(2, "0")}:00
                </span>

                <span>
                  {available} / {required} instances
                </span>
              </div>

              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{
                    width: `${(required / maxValue) * 100}%`
                  }}
                />
              </div>

              <div className="h-2 bg-slate-700 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{
                    width: `${(available / maxValue) * 100}%`
                  }}
                />
              </div>

            </div>
          );
        }
      )}

    </div>

    {/* SLA Breaches */}
    <h3 className="text-lg font-semibold mt-8 mb-3">
      SLA Breach Details
    </h3>

    {recommendation.elasticity.slaBreachHours.length === 0 ? (
      <p className="text-green-400">
        No SLA breaches detected.
      </p>
    ) : (
      <div className="space-y-2">
        {recommendation.elasticity.slaBreachHours.map(
          item => (
            <p
              key={item.hour}
              className="text-red-400 text-sm bg-slate-800 p-3 rounded-lg"
            >
              {String(item.hour).padStart(2, "0")}:00 —
              Required: {item.required},
              Available: {item.available}
            </p>
          )
        )}
      </div>
    )}

  </div>
)}


{/* Scenario Comparison */}
<div className="mt-8 bg-slate-900 border border-blue-500 rounded-xl p-6">

  <h2 className="text-2xl font-bold text-blue-400">
    Scenario Comparison
  </h2>

  <p className="text-slate-400 text-sm mt-2">
    Compare two saved workloads side by side.
  </p>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">

    <div>
      <label className="block mb-2">Scenario A</label>
      <select
        value={compareScenarioA}
        onChange={(e) => setCompareScenarioA(e.target.value)}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
      >
        <option value="">Select Scenario A</option>
        {savedScenarios.map(s => (
          <option key={s.id} value={String(s.id)}>
            {s.name}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label className="block mb-2">Scenario B</label>
      <select
        value={compareScenarioB}
        onChange={(e) => setCompareScenarioB(e.target.value)}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
      >
        <option value="">Select Scenario B</option>
        {savedScenarios.map(s => (
          <option key={s.id} value={String(s.id)}>
            {s.name}
          </option>
        ))}
      </select>
    </div>

  </div>

  {compareScenarioA && compareScenarioB && (
    (() => {
      const a = savedScenarios.find(
        s => String(s.id) === compareScenarioA
      );

      const b = savedScenarios.find(
        s => String(s.id) === compareScenarioB
      );

      if (!a || !b) return null;

      const getCost = (scenario) => {
        const costs = scenario.recommendation?.costs;

        if (!costs) return null;

        return Math.min(
          ...Object.values(costs).map(c => c.total)
        );
      };

      const costA = getCost(a);
      const costB = getCost(b);

      return (
        <div className="overflow-x-auto mt-8">

          <table className="w-full text-left">

            <thead>
              <tr className="border-b border-slate-700">
                <th className="p-3">Feature</th>
                <th className="p-3 text-blue-400">{a.name}</th>
                <th className="p-3 text-green-400">{b.name}</th>
              </tr>
            </thead>

            <tbody>
              {[
                ["Users", a.users, b.users],
                ["Storage (GB)", a.storage, b.storage],
                ["Data Transfer (GB)", a.dataOut, b.dataOut],
                ["Traffic Pattern", a.traffic, b.traffic],
                ["Service Model", a.recommendation?.serviceModel || "Not available", b.recommendation?.serviceModel || "Not available"],
                ["Deployment Model", a.recommendation?.deploymentModel || "Not available", b.recommendation?.deploymentModel || "Not available"],
                ["Lowest Monthly Cost", costA === null ? "Not available" : `₹${costA.toFixed(2)}`, costB === null ? "Not available" : `₹${costB.toFixed(2)}`]
              ].map(([label, valueA, valueB]) => (
                <tr key={label} className="border-b border-slate-800">
                  <td className="p-3 text-slate-400">{label}</td>
                  <td className="p-3">{valueA}</td>
                  <td className="p-3">{valueB}</td>
                </tr>
              ))}
            </tbody>

          </table>

          {costA !== null && costB !== null && (
            <p className="mt-6 text-green-400 font-semibold">
              {costA === costB
                ? "Both scenarios have the same lowest estimated cost."
                : `${costA < costB ? a.name : b.name} has the lower estimated monthly cost.`}
            </p>
          )}

        </div>
      );
    })()
  )}

</div>


{/* Saved Workload Scenarios */}
<div className="mt-8 bg-slate-900 border border-slate-700 rounded-xl p-6">

  <h2 className="text-2xl font-bold text-blue-400">
    Saved Workload Scenarios
  </h2>

  <p className="text-slate-400 text-sm mt-2">
    Save and manage your workload configurations.
  </p>

  {/* Save Scenario */}
  <div className="flex flex-col sm:flex-row gap-3 mt-6">

    <input
      type="text"
      value={scenarioName}
      onChange={(e) => setScenarioName(e.target.value)}
      placeholder="Enter scenario name"
      className="flex-1 bg-slate-800 border border-slate-600 rounded-lg p-3 text-white"
    />

    <button
      onClick={saveScenario}
      className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold"
    >
      Save Scenario
    </button>
    

  </div>

  {/* Saved Scenario List */}
  <h3 className="text-lg font-semibold mt-8 mb-4">
    Your Saved Scenarios ({savedScenarios.length})
  </h3>

  {savedScenarios.length === 0 ? (

    <p className="text-slate-400 bg-slate-800 p-4 rounded-lg">
      No saved scenarios yet. Save your first workload!
    </p>

  ) : (

    <div className="space-y-3">

      {savedScenarios.map((scenario) => (

        <div
          key={scenario.id}
          className="bg-slate-800 border border-slate-700 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >

          <div>
            <h4 className="font-semibold text-white">
              {scenario.name}
            </h4>

            <p className="text-sm text-slate-400 mt-1">
              Users: {scenario.users} |
              Storage: {scenario.storage} GB
            </p>
          </div>

          <div className="flex gap-2">

            <button
              onClick={() => loadScenario(scenario)}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm"
            >
              Load
            </button>
            <button
  onClick={() => shareScenario(scenario.id)}
  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
>
  Share
</button>

            <button
              onClick={() => deleteScenario(scenario.id)}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm"
            >
              Delete
            </button>

          </div>

        </div>

      ))}

    </div>

  )}

</div>


      </div>
    </main>
  );
}


