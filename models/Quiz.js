const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({
    title: {
        type: String,
    },
    description: {
        type: String,
    },
    role: {
        type: String,
    },
    clientId: {
        type: String,
        index: true
    },
    experienceLevel: {
        type: String,
        enum: ["Fresher", "Junior", "Mid", "Senior"],
    },
    duration: {
        type: Number,
        default: 30
    }, // in minutes
    totalMarks: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    },
    questions: [
        {
            questionText: { type: String, },
            options: [{ type: String, }],
            correctAnswer: { type: String,},
            marks: { type: Number, default: 1 }
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Quiz", quizSchema);