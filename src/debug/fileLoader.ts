import { container } from '../di/container';
import { IFileLoader } from '../io/IFileLoader';

async function main() {
  const loader = container.resolve<IFileLoader>('IFileLoader');

  try {
    const map = await loader.loadFile('valid_map_01.txt');
    console.log('Map loaded successfully!');
    console.log('\n');
    console.log('Map dimensions:', map.length, 'rows');
    console.log('\n');

    if (map.length > 0) {
      for (let i = 0; i < map.length; i++) {
        console.log(`Row ${i} has ${map[i].length} columns`);
      }
    }
    console.log('\n');
    console.log('Map display:');
    map.forEach((row, index) => {
      console.log(`Row ${index}:`, row.join(''));
    });
  } catch (error) {
    console.error(error);
  }
}

main();
