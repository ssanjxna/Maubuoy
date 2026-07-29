import streamlit as st
import pandas as pd
import plotly.graph_objects as go
import json
import ollama
from PIL import Image
import base64

# --- PAGE CONFIG ---
st.set_page_config(page_title="MauBuoy AI", layout="wide", page_icon="🌊")

# --- ZONE A: TOP STATUS BAR ---
st.header("🌊 MauBuoy: Coral Reef Health Forecast")
col_site, col_risk = st.columns([2, 1])
with col_site:
    site = st.selectbox("Monitoring Site", ["Blue Bay Marine Park", "Albion Coast", "Pointe-aux-Feuilles"])
with col_risk:
    # Placeholder - will be updated by Gemma 4 response
    st.metric("Risk Score", value="--/100", delta="Awaiting Analysis")

# --- ZONE B: LEFT PANEL - LIVE SENSORS + IMAGE UPLOAD ---
left_col, center_col, right_col = st.columns([1, 2, 1])

with left_col:
    st.subheader("📡 Live Buoy Sensors")
    # TODO: Load real NOAA CSV here based on 'site' selection
    m1, m2 = st.columns(2)
    m1.metric("🌡️ Temp", "30.5°C", delta="⚡ Adaptive Mode")
    m2.metric("💧 pH", "7.9")
    m3, m4 = st.columns(2)
    m3.metric("🫧 Dissolved O₂", "6.2 mg/L")
    m4.metric("🌊 Turbidity", "12 NTU")
    
    st.divider()
    st.subheader("📷 Coral Image Analysis")
    uploaded_file = st.file_uploader("Upload underwater coral photo", type=["jpg", "png", "jpeg"])
    if uploaded_file:
        image = Image.open(uploaded_file)
        st.image(image, caption="Uploaded Coral Image", use_column_width=True)

# --- ZONE C: CENTER PANEL - FORECAST & INTERVENTION SIMULATOR ---
with center_col:
    st.subheader("📈 30-Day Bleaching Risk Forecast")
    # TODO: Replace with real Plotly chart driven by Gemma 4 prediction
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=[1,7,8,21,22,30], y=[65,65,85,85,40,40], mode='lines+markers', name='Risk Trajectory'))
    fig.update_layout(height=300, margin=dict(l=0,r=0,t=30,b=0))
    st.plotly_chart(fig, use_container_width=True)
    
    st.subheader("🛠️ Intervention Impact Simulator")
    apply_shading = st.toggle("Apply Temporary Shading Within 48h?")
    if apply_shading:
        st.success("✅ Predicted Recovery Probability: 75% in 45 days (Source: van Woesik 2022)")
    else:
        st.warning("⚠️ Baseline Recovery Potential: 42% over 30 days")

# --- ZONE D: RIGHT PANEL - STAKEHOLDER TABS ---
with right_col:
    st.subheader("👥 Stakeholder Alerts")
    tab_min, tab_mmcs, tab_fish, tab_tour = st.tabs(["Ministry", "MMCS", "Fishers", "Tourism"])
    with tab_min:
        st.caption("SDG 14.2 Progress Tracker")
        st.info("National monitoring coverage: 3/12 zones active.")
    with tab_mmcs:
        st.caption("Early Warning System")
        st.warning("⚠️ Thermal stress detected. Validation dive recommended within 24h.")
    with tab_fish:
        st.caption("Creole SMS Alert")
        st.chat_message("user").write("⚠️ Blue Bay: Ris modere. Evit pech dan zonn koray jiska vandredi.")
    with tab_tour:
        st.caption("Guest-Facing Badge")
        st.success("🐠 Reef Health: Moderate Stress | Climate-Resilient Monitoring Active")

# --- ZONE E: BOTTOM FEEDBACK STRIP ---
st.divider()
fb_col1, fb_col2 = st.columns([3, 1])
with fb_col1:
    st.caption("Data Source: NOAA CRW Historical | Model: Gemma-4 Multimodal Agent | ✅ Requires MMCS Validation")
with fb_col2:
    st.button("👍 Validate Prediction")
    st.button("👎 Flag Error")