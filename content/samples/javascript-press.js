const button = document.querySelector("#like");
let likes = 0;

button.addEventListener("click", () => {
  likes += 1;
  button.textContent = `Liked ${likes} times`;
});
