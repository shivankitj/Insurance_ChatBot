const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  filledFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },

  progress: {
    totalFields: { type: Number, default: 0 },
    filledCount: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    sections: {
      personal_info: { type: Number, default: 0 },
      policy_details: { type: Number, default: 0 },
      vehicle_property: { type: Number, default: 0 },
      beneficiaries: { type: Number, default: 0 },
      medical_risk: { type: Number, default: 0 }
    }
  },

  status: {
    type: String,
    enum: ['in_progress', 'submitted'],
    default: 'in_progress'
  },

  submittedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Index for querying by status
applicationSchema.index({ status: 1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
