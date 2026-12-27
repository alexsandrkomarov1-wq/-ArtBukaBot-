package org.komarova.core.shared

/**
 * Portable domain contract shared by Android, iOS and JVM desktop hosts.
 * Platform code owns persistence, encryption, permissions and transport.
 */
data class CoreRecord(
    val recordId: String,
    val entityType: String,
    val schemaVersion: Int,
    val payload: String,
    val modifiedAtEpochMillis: Long,
    val clock: VectorClock
) {
    init {
        require(recordId.isNotBlank()) { "recordId must not be blank" }
        require(entityType.isNotBlank()) { "entityType must not be blank" }
        require(schemaVersion > 0) { "schemaVersion must be positive" }
        require(modifiedAtEpochMillis >= 0) { "modifiedAtEpochMillis must not be negative" }
    }
}

data class VectorClock(private val counters: Map<String, Long> = emptyMap()) {
    init {
        require(counters.keys.all { it.isNotBlank() }) { "device IDs must not be blank" }
        require(counters.values.all { it >= 0 }) { "clock counters must not be negative" }
    }

    fun increment(deviceId: String): VectorClock {
        require(deviceId.isNotBlank()) { "deviceId must not be blank" }
        return VectorClock(counters + (deviceId to ((counters[deviceId] ?: 0L) + 1L)))
    }

    fun merge(other: VectorClock): VectorClock {
        val keys = counters.keys + other.counters.keys
        return VectorClock(keys.associateWith { maxOf(counters[it] ?: 0L, other.counters[it] ?: 0L) })
    }

    fun relationTo(other: VectorClock): ClockRelation {
        val keys = counters.keys + other.counters.keys
        var less = false
        var greater = false
        for (key in keys) {
            val left = counters[key] ?: 0L
            val right = other.counters[key] ?: 0L
            if (left < right) less = true
            if (left > right) greater = true
        }
        return when {
            !less && !greater -> ClockRelation.EQUAL
            less && !greater -> ClockRelation.BEFORE
            greater && !less -> ClockRelation.AFTER
            else -> ClockRelation.CONCURRENT
        }
    }

    fun snapshot(): Map<String, Long> = counters.toMap()
}

enum class ClockRelation { BEFORE, AFTER, EQUAL, CONCURRENT }

sealed interface SyncDecision {
    data class KeepLocal(val record: CoreRecord) : SyncDecision
    data class KeepRemote(val record: CoreRecord) : SyncDecision
    data class MergeRequired(
        val local: CoreRecord,
        val remote: CoreRecord,
        val mergedClock: VectorClock
    ) : SyncDecision
}

/**
 * Never resolves concurrent edits by timestamp alone: device clocks can drift.
 * A concurrent edit is surfaced for a domain-specific merge or owner decision.
 */
object SyncConflictResolver {
    fun resolve(local: CoreRecord, remote: CoreRecord): SyncDecision {
        require(local.recordId == remote.recordId) { "Cannot compare different record IDs" }
        require(local.entityType == remote.entityType) { "Entity type mismatch" }
        val relation = local.clock.relationTo(remote.clock)
        return when (relation) {
            ClockRelation.AFTER -> SyncDecision.KeepLocal(local)
            ClockRelation.BEFORE -> SyncDecision.KeepRemote(remote)
            ClockRelation.EQUAL -> if (local.payload == remote.payload) {
                SyncDecision.KeepLocal(local)
            } else {
                SyncDecision.MergeRequired(local, remote, local.clock.merge(remote.clock))
            }
            ClockRelation.CONCURRENT -> SyncDecision.MergeRequired(local, remote, local.clock.merge(remote.clock))
        }
    }
}
