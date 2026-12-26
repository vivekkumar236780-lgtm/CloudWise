
export const cloudRates = {
  iaas: {
    small: { hourly: 4, capacity: 100 },
    medium: { hourly: 8, capacity: 200 },
    large: { hourly: 16, capacity: 400 }
  },

  reservedDiscount: 0.40,

  paas: {
    hourly: 6,
    capacity: 150
  },

  saas: {
    perUser: 150
  },

  onPremise: {
    serverCost: 240000,
    months: 36,
    monthlyMaintenance: 3000,
    capacity: 400
  },

  storagePerGB: 2,
  transferPerGB: 5,

  hoursPerMonth: 720,
  targetUtilisation: 0.70,
minimumInstances: 1,
scaleUpDelayHours: 1,
daysPerMonth: 30
};
