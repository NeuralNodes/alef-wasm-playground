package nl.belastingdienst.merlin.wasm;

import org.teavm.jso.JSExport;

/**
 * TeaVM `wasm-gc` entrypoint exporting the `MerlinSession` JSON API to JavaScript / Web Worker.
 */
public final class MerlinWasmEntrypoint {
    private static final MerlinSessionManager MANAGER =
            new MerlinSessionManager(PocModelRegistry.build());

    public static void main(String[] args) {
        // Entrypoint required by TeaVM; session methods are called via @JSExport.
    }

    @JSExport
    public static String getCapabilities(String payloadJson) {
        return MANAGER.getCapabilities();
    }

    @JSExport
    public static String createSession(String payloadJson) {
        return MANAGER.createSession(payloadJson);
    }

    @JSExport
    public static String checkExpectations(String payloadJson) {
        return MANAGER.checkExpectations(payloadJson);
    }

    @JSExport
    public static String listObjects(String payloadJson) {
        return MANAGER.listObjects(payloadJson);
    }

    @JSExport
    public static String inspectObject(String payloadJson) {
        return MANAGER.inspectObject(payloadJson);
    }

    @JSExport
    public static String inspectAttribute(String payloadJson) {
        return MANAGER.inspectAttribute(payloadJson);
    }

    @JSExport
    public static String inspectFeature(String payloadJson) {
        return MANAGER.inspectFeature(payloadJson);
    }

    @JSExport
    public static String inspectRole(String payloadJson) {
        return MANAGER.inspectRole(payloadJson);
    }

    @JSExport
    public static String checkConsistency(String payloadJson) {
        return MANAGER.checkConsistency(payloadJson);
    }

    @JSExport
    public static String getViolations(String payloadJson) {
        return MANAGER.getViolations(payloadJson);
    }

    @JSExport
    public static String disposeSession(String payloadJson) {
        return MANAGER.disposeSession(payloadJson);
    }
}
