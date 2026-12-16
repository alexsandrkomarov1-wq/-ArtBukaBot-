package org.komarova.core.shared

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class CoreSyncTest {
    private fun record(payload: String, clock: VectorClock) = CoreRecord(
        recordId = "EVENT-1",
        entityType = "event",
        schemaVersion = 1,
        payload = payload,
        modifiedAtEpochMillis = 100,
        clock = clock
    )

    @Test
    fun newerCausalVersionWins() {
        val base = VectorClock().increment("phone")
        val local = record("local", base.increment("phone"))
        val remote = record("remote", base)
        assertIs<SyncDecision.KeepLocal>(SyncConflictResolver.resolve(local, remote))
    }

    @Test
    fun concurrentEditsRequireExplicitMerge() {
        val local = record("local", VectorClock().increment("phone"))
        val remote = record("remote", VectorClock().increment("desktop"))
        val decision = SyncConflictResolver.resolve(local, remote)
        val merged = assertIs<SyncDecision.MergeRequired>(decision)
        assertEquals(1L, merged.mergedClock.snapshot()["phone"])
        assertEquals(1L, merged.mergedClock.snapshot()["desktop"])
    }

    @Test
    fun equalClockWithDifferentPayloadIsNotSilentlyOverwritten() {
        val clock = VectorClock().increment("phone")
        assertIs<SyncDecision.MergeRequired>(
            SyncConflictResolver.resolve(record("a", clock), record("b", clock))
        )
    }
}
