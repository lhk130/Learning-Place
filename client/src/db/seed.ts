import { db, type Unit, type Lesson } from './index';
import initialData from '../data/initialLessons.json';

export async function hydrateDatabaseIfEmpty() {
  try {
    const unitCount = await db.units.count();
    if (unitCount === 0) {
      console.log('🌱 Hydrating empty IndexedDB with initial 3-unit lessons data...');

      const unitsToInsert: Unit[] = [];
      const lessonsToInsert: Lesson[] = [];

      for (const unit of initialData.units) {
        unitsToInsert.push({
          id: unit.id,
          number: unit.number,
          title: unit.title,
          englishTitle: unit.englishTitle,
          description: unit.description,
          color: unit.color,
          badge: unit.badge
        });

        for (const lesson of unit.lessons) {
          lessonsToInsert.push({
            id: lesson.id,
            unitId: lesson.unitId,
            title: lesson.title,
            description: lesson.description,
            xpReward: lesson.xpReward,
            isCheckpoint: lesson.isCheckpoint || false,
            questions: lesson.questions as any
          });
        }
      }

      await db.units.bulkAdd(unitsToInsert);
      await db.lessons.bulkAdd(lessonsToInsert);
      console.log(`✅ Successfully seeded ${unitsToInsert.length} units and ${lessonsToInsert.length} lessons into Dexie.`);
    }
  } catch (error) {
    console.error('Error hydrating Dexie DB:', error);
  }
}
