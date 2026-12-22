const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";

describe("GET /api/fonte-renda", () => {
  it("retorna HTTP 200", async () => {
    const response = await fetch(`${baseUrl}/api/fonte-renda`);

    expect(response.status).toBe(200);
  });
});
