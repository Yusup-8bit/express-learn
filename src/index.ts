import app from "./app.js";
import AppDataSource from "./data-source.js";
import env from "./env.js";

async function bootstrap() {
  try {
    await AppDataSource.initialize();

    app.listen(env.PORT, () => {
      console.log(`http://${env.HOST}:${env.PORT}`);
    });
  } catch (e: any) {
    if (e instanceof AggregateError) {
      e.errors.forEach((err, index) => {
        console.error(`Error ${index + 1}:`, err.message);
      });
    }
    console.log(e.message);
  }
}

bootstrap();
