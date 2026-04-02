 🌾 AgroWatch – Pest Spread Modelling System

📌 Overview

AgroWatch is an interactive web-based simulation system that models the spread of pests across agricultural farmland using a **Cellular Automata (CA)** approach. The project helps visualize how environmental factors such as humidity, crop density, and wind direction influence pest outbreaks and crop damage over time.

This tool is designed for **educational, research, and agricultural planning purposes**, enabling users to understand and predict pest propagation patterns in a controlled virtual environment.

---

🚀 Features

* 🌱 **Grid-Based Farm Simulation**
  Represents farmland as a 45×45 grid where each cell corresponds to a crop unit.

* 🦗 **Dynamic Pest Spread Model**
  Simulates pest propagation using probabilistic rules based on:

  * Spread rate
  * Humidity
  * Crop density
  * Wind direction

* 🌬️ **Environmental Controls**
  Adjustable parameters allow real-time experimentation with:

  * Humidity
  * Crop density
  * Pest aggressiveness
  * Wind direction (8 directions)

* 🎨 **Interactive Paint Mode**

  * Infect crops manually
  * Add barriers (firebreaks)
  * Restore healthy crops

* 📊 **Real-Time Statistics Dashboard**

  * Healthy, infected, and dead crops
  * Percentage of affected area
  * Risk level classification

* ⚠️ **Risk Analysis System**
  Automatically classifies infestation severity into:

  * Minimal
  * Low
  * Moderate
  * High
  * Critical

* 📈 **Infection Timeline Visualization**
  Displays graphical trends of infection and crop loss over time.

* 📋 **Event Logging System**
  Records simulation events including:

  * Step number
  * New infections
  * Environmental conditions

* 🌡️ **Heatmap Visualization**
  Shows intensity and risk zones of pest spread across the field.

* 🌐 **Multi-Language Support**
  Supports:

  * English
  * Hindi
  * Telugu

---

🧠 Working Principle

The system is based on a **Cellular Automata model** where:

* Each grid cell represents a crop with a specific state:

  * Healthy
  * Infected
  * Actively spreading
  * Dead
  * Barrier

* At every simulation step:

  * Infected cells attempt to spread pests to neighboring cells

  * Spread probability is calculated using:

    **P = Spread Rate × Humidity × Crop Density**

  * Wind direction increases spread probability in a specific direction

  * Infection evolves over time:

    * Early stage → Active spread → Crop death

---

🏗️ Tech Stack

* **Frontend:** React.js (Hooks: useState, useEffect, useRef, useCallback)
* **Rendering:** HTML5 Canvas
* **Styling:** Custom CSS (modern UI with gradients and animations)
* **Visualization:** SVG-based charts

---

🎯 Use Cases

* Agricultural research and simulation
* Educational demonstrations of disease/pest spread
* Smart farming and precision agriculture concepts
* Hackathon and academic projects

---

🕹️ How to Use

1. Select a **paint mode** (Infect / Barrier / Restore)
2. Click or drag on the grid to modify cells
3. Adjust environmental parameters using sliders
4. Set wind direction
5. Click **RUN** to start simulation
6. Monitor statistics, charts, and logs in real-time

---

📊 Risk Classification

| Infection % | Risk Level |
| ----------- | ---------- |
| 0–5%        | Minimal    |
| 5–15%       | Low        |
| 15–35%      | Moderate   |
| 35–60%      | High       |
| >60%        | Critical   |

---

🔮 Future Enhancements

* AI-based pest prediction models
* Real-world weather data integration
* Mobile application support
* Backend storage for simulation history
* Advanced visualization dashboards

---
👨‍💻 Author

Developed as part of a hackathon project to demonstrate real-time pest spread modelling using computational techniques.

---
