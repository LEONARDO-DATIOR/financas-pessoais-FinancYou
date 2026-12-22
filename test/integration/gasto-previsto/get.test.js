const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("GET /api/gasto-previsto", () => {
  it("retorna HTTP 200", async () => {
    const response = await fetch(`${baseUrl}/api/gasto-previsto`);

    expect(response.status).toBe(200);
  });
});
