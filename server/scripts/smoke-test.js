const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const testDatabasePath = path.join(__dirname, "..", "data", "smoke-test.sqlite");
process.env.DATABASE_PATH = testDatabasePath;

function removeTestDatabase() {
  for (const filePath of [testDatabasePath, `${testDatabasePath}-wal`, `${testDatabasePath}-shm`]) {
    if (fs.existsSync(filePath)) {
      fs.rmSync(filePath);
    }
  }
}

removeTestDatabase();

const app = require("../index");

const server = app.listen(0, async () => {
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const createResponse = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Prepare practical exam",
        description: "Build and verify the task manager"
      })
    });

    assert.equal(createResponse.status, 201);
    const created = await createResponse.json();
    assert.equal(created.task.completed, false);

    const updateResponse = await fetch(`${baseUrl}/api/tasks/${created.task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true })
    });

    assert.equal(updateResponse.status, 200);

    const listResponse = await fetch(`${baseUrl}/api/tasks?search=prepare&status=inactive`);
    const listed = await listResponse.json();
    assert.equal(listed.tasks.length, 1);
    assert.equal(listed.tasks[0].title, "Prepare practical exam");
    assert.equal(listed.pagination.page, 1);
    assert.equal(listed.pagination.pageSize, 5);
    assert.equal(listed.pagination.totalItems, 1);

    const deleteResponse = await fetch(`${baseUrl}/api/tasks/${created.task.id}`, {
      method: "DELETE"
    });

    assert.equal(deleteResponse.status, 204);
    console.log("API smoke test passed.");
  } finally {
    server.close(() => {
      removeTestDatabase();
    });
  }
});
