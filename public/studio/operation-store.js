import * as F from '../cloud.js';

export function operationsStore(db, user, onChange, onError) {
  const col = F.collection(db, 'operations');
  const ref = id => F.doc(col, id);
  const unsubscribe = F.onSnapshot(col, snap => {
    onChange(snap.docs.map(doc => ({...doc.data(), id:doc.id})));
  }, onError);

  async function save(record, description, {guardIds = [], validate, updateParent} = {}) {
    const {id, revision = 0, createdAt} = record;
    const log = F.doc(col);
    await F.runTransaction(db, async tx => {
      const current = await tx.get(ref(id));
      const previous = current.data();
      if ((previous?.revision ?? 0) !== revision) throw Error('Este registro foi atualizado. Feche e abra novamente para editar a versão mais recente.');
      const guards = await Promise.all(guardIds.map(async guardId => (await tx.get(ref(guardId))).data()));
      validate?.(guards);
      const {id:recordId, revision:previousRevision, createdAt:created, updatedAt, ...payload} = record;
      if (updateParent) {
        const [parent] = guards;
        tx.update(ref(guardIds[0]), {...updateParent(parent), revision:parent.revision+1, updatedAt:F.serverTimestamp()});
      }
      tx.set(ref(id), {...payload, revision:revision+1, updatedAt:F.serverTimestamp(),
        createdAt:createdAt ?? F.serverTimestamp()});
      tx.set(log, {type:'history', targetId:id, targetType:record.type, targetName:record.name,
        action:description, actor:user.displayName || user.uid, at:F.serverTimestamp(), revision:revision+1});
    });
  }
  return {save, unsubscribe};
}
