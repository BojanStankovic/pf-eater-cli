import { container } from '../di/container';
import { IMapSolver } from '../core/map-solver/IMapSolver';
import { readdirSync } from 'fs';
import path from 'path';

async function main() {
  const mapSolver = container.resolve<IMapSolver>('IMapSolver');

  // Simulate a single map file
  // await mapSolver.simulate('valid_map_06.txt');
  // return;

  // Get all map files in the maps folder
  const mapFiles = readdirSync(path.join(process.cwd(), 'maps')).filter(
    (file) => path.extname(file) === '.txt',
  );

  let counter = 0;
  for (const mapFile of mapFiles) {
    counter++;

    console.log('--------------------------------');
    console.log(`Map file: ${mapFile}`);
    console.log(`Starting simulation ${counter}...`);
    await mapSolver.simulateWithoutDisplay(mapFile);
    console.log(`Simulation ${counter} completed!`);
    console.log('Letters collected:', mapSolver.getResult().letters.join(''));
    console.log('Path taken:', mapSolver.getResult().path.join(''));
  }
}

main();
