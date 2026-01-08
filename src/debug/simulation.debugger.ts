import { container } from '../di/container';
import { IMapSolver } from '../core/map-solver/IMapSolver';

async function main() {
  const mapSolver = container.resolve<IMapSolver>('IMapSolver');
  await mapSolver.simulate();
  console.log('Simulation completed!');
  console.log('\n');
  console.log('Letters collected:', mapSolver.getResult().letters.join(''));
  console.log('Path taken:', mapSolver.getResult().path.join(''));

  console.log('\n');
}

main();
