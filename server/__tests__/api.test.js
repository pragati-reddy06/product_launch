const request = require("supertest");
const app = require("../app");
const db = require("../db");

describe("API Integration Tests (Jest + Supertest)", () => {
  afterAll(async () => {
    // Close DB pool connection after tests finish
    await db.pool.end();
  });

  describe("GET /", () => {
    it("responds with health check message", async () => {
      const res = await request(app).get("/");
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toContain("PreOrder India API is running");
    });
  });

  describe("POST /api/signup validation", () => {
    it("rejects request if missing required fields", async () => {
      const res = await request(app).post("/api/signup").send({
        email: "incomplete@example.com",
      });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe("Name, email, and password are required.");
    });

    it("rejects password shorter than 6 characters", async () => {
      const res = await request(app).post("/api/signup").send({
        name: "Test User",
        email: "shortpass@example.com",
        password: "123",
      });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe("Password must be at least 6 characters long.");
    });
  });

  describe("GET /api/campaigns", () => {
    it("returns list of live/funded campaigns", async () => {
      const res = await request(app).get("/api/campaigns");
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe("Protected Routes without Token", () => {
    it("rejects access to /api/me/preorders without Authorization header", async () => {
      const res = await request(app).get("/api/me/preorders");
      expect(res.statusCode).toBe(401);
      expect(res.body.error).toContain("No token provided");
    });
  });
});
