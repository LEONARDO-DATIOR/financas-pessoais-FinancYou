const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("GET /api/forma-pagamento", () => {
  it("retorna HTTP 200", async () => {
    const response = await fetch(`${baseUrl}/api/forma-pagamento`);

    expect(response.status).toBe(200);
  });
});
