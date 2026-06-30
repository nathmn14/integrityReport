const API = {
  baseUrl: '/api',

  async submitReport(formData) {
    const response = await fetch(`${this.baseUrl}/reports`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: 'Réponse serveur invalide.',
    }));

    return { ok: response.ok, status: response.status, data };
  },

  async checkHealth() {
    const response = await fetch(`${this.baseUrl}/health`);
    return response.json();
  },
};
