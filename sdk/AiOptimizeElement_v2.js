export class AiOpt extends HTMLElement {
  constructor() {
    super();
    this.originalHtml = this.innerHTML;
    this.optimized = false;
    this.componentId = this.getAttribute("component-id") || "default";
  }

  connectedCallback() {
    setTimeout(() => this.optimize(), 50);
  }

  async optimize() {
    if (this.optimized) return;

    const ids = window.HtmlAI?.getUser?.() || { user_id: "guest" };
    const contextHtml = document.documentElement.outerHTML;

    const payload = {
      user_id: ids.user_id,
      component_ids: [this.componentId], // ✅ array
      changingHtml: this.originalHtml,
      contextHtml
    };


    const response = await fetch("http://localhost:3000/tagAi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) return;

    // ✅ render html
    this.innerHTML = data.changingHtml;
    this.optimized = true;

    // ✅ THIS IS THE KEY LINE
    const rewardBtn = document.getElementById("reward-btn");
    if (rewardBtn && data.variant) {
      rewardBtn.setAttribute("variant", data.variant);
    }
  }
}

customElements.define("ai-opt", AiOpt);