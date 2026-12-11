const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

async function run() {
    console.log("run...");
  try {
    await generate("https://aufziehn-frei.de", ctx)
  } catch (error) {
    console.error(error);
  }
}

window.addEventListener("message", async (event) => {
    console.log("message...");
    
    try {
        console.log(event);

        const link = event.data
        await generate(link, ctx)

    } catch (error) {
        console.error(error, event);
    }
});

run()