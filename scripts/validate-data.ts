import { datasetSchema } from '../src/lib/validation/schema';
import { readData } from './read-data';
const result = datasetSchema.safeParse(readData());
if (!result.success) {
  console.error('Ошибка хронологии:', JSON.stringify(result.error.issues, null, 2));
  process.exitCode = 1;
} else {
  console.log(`Хронология v${result.data.datasetVersion}: ${result.data.events.length} событий, ${result.data.sources.length} источников — проверка пройдена.`);
}
