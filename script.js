for (var i = 2; i <= 100; i++) {
  const randomNumber = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;
  const result = await fetch("http://localhost:8080", {
    method: "POST",
    headers: { "Content-type": "application/json" },
    body: JSON.stringify({
      id: i + 100,
      name: `student${i}`,
      math: randomNumber(50, 100),
      science: randomNumber(50, 100),
    }),
  });
}
