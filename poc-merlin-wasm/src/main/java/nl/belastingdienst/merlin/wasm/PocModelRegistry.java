package nl.belastingdienst.merlin.wasm;

import ALEF_Testen.RegelsMetdagsoorten.ParS_Dagsoorttermijnen_7714d3ccfa5fd2048ce936508a50f210_0;
import ALEF_Testen.RegelsMetdagsoorten.ReCo_Regelsmetdagsoorten_7d5075af715a19273ef0a1ee44bc28fd_0;
import ALEF_Testen.RegelsMetdagsoorten.TC_Werkenfeestdagen_5f84c4ef66a38ca6c25ea14d5e43a9be_0.ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e;
import ALEF_Testen.gegevens.DomE_Vervoerswijze_4bb3d8a28f293cf27dc2335a75379bcb_i;
import ALEF_Testen.gegevens.TC_Condities_9adc2ed7bd081d01c10c6797e6d9c46f_0.ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a;
import ALEF_Testen.gegevens.TC_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_0.ObjT_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_a;
import ALEF_Testen.gegevens.TC_Testmodel1_6b9efb124fd7cace055af96130b4f89e_0.*;
import ALEF_Testen.gegevens.TC_Testmodel2_00df38e2f48d5f2069f7afe098769b06_0.*;
import ALEF_Testen.regels.ReCo_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_0;
import ALEF_Testen.regels.ReCo_Samengesteldeconditi_fa364d4a7cf8d618233418297350b07c_0;
import ALEF_Testen.regels.ReCo_Testregels1_3f952ef1dda93cc7c06fa54ffc9ee07a_0;
import ALEF_Testen.regels.ReCo_Testregels2_ff69a5b436714de815b2e7a78aaa21ea_0;
import Beslistabellen_Test.ALEF2112.DomE_Domein1_f5cbc3b40be55cf88f1ce0b867da24f9_e;
import Beslistabellen_Test.ALEF2112.ReCo_Alef2112_regelgroep_436413f083b6359e9564367a7cddbe78_0;
import Beslistabellen_Test.ALEF2112.TC_Alef2112Om_2241e54f1d34d7ad39823bf380166fca_0.*;
import acties.verdeling.VerdelingMeerdereSnoeppotten.ReCo_Verdeling_fa053de14ff9f2d9fb74fba398d2baed_0;
import acties.verdeling.VerdelingMeerdereSnoeppotten.TC_Verdeling_fa053de14ff9f2d9fb74fba398d2baed_0.*;
import nl.belastingdienst.merlin.io.adapter.readers.*;
import nl.belastingdienst.merlin.io.adapter.writers.*;

import java.util.Collections;

/**
 * Hand-written PoC registry covering all timeless ALEF/Merlin constructs in one TeaVM `wasm-gc` binary:
 *  1. `ALEF_Testen.RegelsMetdagsoorten` (Dagsoorten, datums, parameters, BigRational, MConsistencyRule)
 *  2. `TestModel 1` + `TestRegels 1` (meervoudige objecten, feittypen, rollen, MCreationRule)
 *  3. `TestModel 2` + `TestRegels 2` (enum `DomE_Vervoerswijze`, zelf-referentie, MCreationRule)
 *  4. `Huis` (`ALEF_Testen.gegevens` + `regels`) — `MConsistencyRule` ("Een schuurtje is geen huis")
 *  5. `Condities` + `SamengesteldeCondities` (`ALEF_Testen`) — `MKenmerkKey` (invoer + afgeleide kenmerken + Count)
 *  6. `Beslistabellen_Test.ALEF2112` — `beslistabelspraak` (beslistabellen met kenmerk/rol/enum)
 *  7. `acties.verdeling.VerdelingMeerdereSnoeppotten` — `MDistributionRule` + `alef_runtime.verdeling.Verdeling`
 */
public final class PocModelRegistry {
    private static final String WKD = "91ada6ff-f45e-4b59-8f7e-7fa6c3590a24_ALEF_Testen.RegelsMetdagsoorten__";
    private static final String GEG = "0ee82fa4-d058-4165-ad5a-d5321eff906c_ALEF_Testen.gegevens__";
    private static final String REG = "e29bcd0a-0a79-44cd-98ad-21833e17818b_ALEF_Testen.regels__";
    private static final String BT  = "5f1987b5-592e-4e1d-9e79-ed8c8ecc050f_Beslistabellen_Test.ALEF2112__";
    private static final String VRD = "8d5ebec5-d611-45fe-929e-5d9dc18eb255_acties.verdeling.VerdelingMeerdereSnoeppotten__";

    // Scope 1: RegelsMetDagsoorten
    public static final String SERVICE_WERKDAGEN = WKD + "4887577146291511218";
    public static final String REGELGROEP_DAGSOORTEN = WKD + "2451177311546257571";
    public static final String PARAMSET_DAGSOORTTERMIJNEN = WKD + "1621717511611314632";
    public static final String OBJT_BESLISSING = WKD + "2451177311546257606";

    // Scope 2: TestModel 1 + TestRegels 1
    public static final String REGELGROEP_TESTREGELS1 = REG + "5308915033918683370";
    public static final String OBJT_PERSOON = GEG + "5308915033918683372";
    public static final String OBJT_HUISDIER = GEG + "5308915033918683392";
    public static final String OBJT_ROOFDIER = GEG + "7593368399143898989";
    public static final String FEIT_BAASJE_VAN = GEG + "5308915033918707770";
    public static final String ROL_BAASJE = GEG + "5308915033918708060";
    public static final String ROL_GEZELSCHAPSDIER = GEG + "5308915033918710721";
    public static final String FEIT_AANVAL_OP = GEG + "9052835307407338482";
    public static final String ROL_DADER = GEG + "9052835307407338484";
    public static final String ROL_SLACHTOFFER = GEG + "9052835307407338505";

    // Scope 3: TestModel 2 + TestRegels 2
    public static final String REGELGROEP_TESTREGELS2 = REG + "4936105317114451603";
    public static final String OBJT_WERKNEMER = GEG + "4936105317114451334";
    public static final String OBJT_TEGEMOETKOMING = GEG + "4936105317114451506";
    public static final String FEIT_TEGEMOETKOMING = GEG + "4936105317114451693";
    public static final String ROL_FORENS = GEG + "4936105317114451695";
    public static final String ROL_TEGEMOETKOMING = GEG + "4936105317114451706";
    public static final String FEIT_ONDERKNUPPEL = GEG + "8220867309770704303";
    public static final String ROL_RAPPORTERENDE = GEG + "8220867309770704305";
    public static final String ROL_LEIDINGGEVENDE = GEG + "8220867309770704335";

    // Scope 4: Huis (MConsistencyRule)
    public static final String REGELGROEP_HUIS = REG + "5456517146936294913";
    public static final String OBJT_HUIS = GEG + "5456517146936293378";

    // Scope 5: Condities + SamengesteldeCondities (MKenmerkKey + Count)
    public static final String REGELGROEP_CONDITIES = REG + "3348627138562155772";
    public static final String OBJT_BAK = GEG + "3348627138562164923";

    // Scope 6: Beslistabellen_Test.ALEF2112 (Beslistabellen + Kenmerk + Rol + Enum)
    public static final String REGELGROEP_BESLISTABEL = BT + "alef2112_regelgroep";
    public static final String OBJT_BT_OT = BT + "6130036226008442362";
    public static final String OBJT_BT_KIND = BT + "6130036226011395367";
    public static final String FEIT_BT_OUDER_KIND = BT + "6130036226011395583";
    public static final String ROL_BT_OUDER = BT + "rolA_ouder";
    public static final String ROL_BT_KIND = BT + "rolB_kind";

    // Scope 7: VerdelingMeerdereSnoeppotten (MDistributionRule + Verdeling)
    public static final String REGELGROEP_VERDELING = VRD + "regelgroep_verdeling";
    public static final String OBJT_VERDELER = VRD + "5266023659380246945";
    public static final String OBJT_SNOEPPOT = VRD + "5266023659380246618";
    public static final String OBJT_ONTVANGER = VRD + "5266023659380246693";
    public static final String FEIT_SNOEPPOT_VAN_VERDELER = VRD + "5266023659380246958";
    public static final String ROL_EIGENAAR = VRD + "rolA_eigenaar";
    public static final String ROL_SNOEPPOT = VRD + "rolB_snoeppot";
    public static final String FEIT_ONTVANGERRS = VRD + "5266023659380247013";
    public static final String ROL_VERDELER = VRD + "rolA_verdeler";
    public static final String ROL_ONTVANGER = VRD + "rolB_ontvanger";

    private PocModelRegistry() {}

    public static SmiModelRegistry build() {
        SmiModelRegistry reg = new SmiModelRegistry(
                "ALEF Stress-Test (Dagsoorten + TestModel 1/2 + Huis + Condities + Beslistabel + Verdeling)",
                SERVICE_WERKDAGEN
        );

        DateToDateTimeReader dateReader = new DateToDateTimeReader();
        DateTimeToDateWriter dateWriter = new DateTimeToDateWriter("valueDate");
        DecimalToRationalReader numReader = new DecimalToRationalReader();
        RationalToDecimalWriter numWriter = new RationalToDecimalWriter("valueDecimal");
        StringToStringReader strReader = new StringToStringReader();
        StringToStringWriter strWriter = new StringToStringWriter("valueString");
        BooleanToBooleanReader boolReader = new BooleanToBooleanReader();
        BooleanToBooleanWriter boolWriter = new BooleanToBooleanWriter("valueBoolean");

        // ------------------------------------------------------------------
        // 1. RegelsMetDagsoorten (werkdagenservice)
        // ------------------------------------------------------------------
        reg.registerObjectType(
                OBJT_BESLISSING, "Beslissing",
                ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.class,
                ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e::new
        )
                .addAttribute(WKD + "2451177311560246606", "vervaldag",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.vervaldag_a4, dateReader, dateWriter)
                .addAttribute(WKD + "2451177311560246667", "datum dagtekening",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.datumDagtekening_b4, dateReader, dateWriter)
                .addAttribute(WKD + "4887577146291511418", "gegevenTermijn",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.gegevenTermijn_c4, numReader, numWriter)
                .addAttribute(WKD + "1621717511621514949", "verlengingsTermijn",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.verlengingsTermijn_d4, numReader, numWriter)
                .addAttribute(WKD + "2451177311546257650", "berekendeTermijn",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.berekendeTermijn_e4, numReader, numWriter)
                .addAttribute(WKD + "1286640424976251646", "vijfdeWerkdagNaKerst",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.vijfdeWerkdagNaKerst_f4_0, dateReader, dateWriter)
                .addAttribute(WKD + "1286640424976257962", "dinsdagenPlusWerkdagen",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.dinsdagenPlusWerkdagen_g4_0, dateReader, dateWriter)
                .addAttribute(WKD + "1286640424976258054", "werkdagenPlusDinsdagen",
                        ObjT_Beslissing_9e05a8399d186b247b2f7d5ad5f4b385_e.werkdagenPlusDinsdagen_h4, dateReader, dateWriter);

        reg.registerRuleContext(REGELGROEP_DAGSOORTEN,
                universe -> new ReCo_Regelsmetdagsoorten_7d5075af715a19273ef0a1ee44bc28fd_0(universe, null));
        reg.registerParameterSet(PARAMSET_DAGSOORTTERMIJNEN,
                ParS_Dagsoorttermijnen_7714d3ccfa5fd2048ce936508a50f210_0::new);

        // ------------------------------------------------------------------
        // 2. TestModel 1 + TestRegels 1 (Multi-object + Roles + Object Creation)
        // ------------------------------------------------------------------
        reg.registerObjectType(
                OBJT_PERSOON, "Persoon",
                ObjT_Persoon_028a9c88e84481077a37cf73c863fa8e_a.class,
                ObjT_Persoon_028a9c88e84481077a37cf73c863fa8e_a::new
        )
                .addAttribute(GEG + "5308915033918683423", "persoonsnaam",
                        ObjT_Persoon_028a9c88e84481077a37cf73c863fa8e_a.persoonsnaam_a0, strReader, strWriter)
                .addAttribute(GEG + "9052835307407339830", "is baasje",
                        ObjT_Persoon_028a9c88e84481077a37cf73c863fa8e_a.isBaasje_b0, boolReader, boolWriter);

        reg.registerObjectType(
                OBJT_HUISDIER, "Huisdier",
                ObjT_Huisdier_1c91a415202022023b81eed1a48b5323_c.class,
                ObjT_Huisdier_1c91a415202022023b81eed1a48b5323_c::new
        )
                .addAttribute(GEG + "1165937504481329139", "diernaam",
                        ObjT_Huisdier_1c91a415202022023b81eed1a48b5323_c.diernaam_a2, strReader, strWriter);

        reg.registerObjectType(
                OBJT_ROOFDIER, "Roofdier",
                ObjT_Roofdier_c2fc2b2a576ec6e562cf77c041e8a7e7_e.class,
                ObjT_Roofdier_c2fc2b2a576ec6e562cf77c041e8a7e7_e::new
        )
                .addAttribute(GEG + "7593368399143900090", "roofdiernaam",
                        ObjT_Roofdier_c2fc2b2a576ec6e562cf77c041e8a7e7_e.roofdiernaam_a4, strReader, strWriter)
                .addAttribute(GEG + "8763443231227320226", "is dader",
                        ObjT_Roofdier_c2fc2b2a576ec6e562cf77c041e8a7e7_e.isDader_b4, boolReader, boolWriter);

        reg.registerFactType(
                FEIT_BAASJE_VAN, "baasje van",
                FeitT_BaasjeVan_b426b44203ad67f1f7b46cf4b14a2bce_g.class,
                FeitT_BaasjeVan_b426b44203ad67f1f7b46cf4b14a2bce_g::new,
                ROL_BAASJE, "baasje", FeitT_BaasjeVan_b426b44203ad67f1f7b46cf4b14a2bce_g.rolA_Baasje_g, OBJT_PERSOON,
                ROL_GEZELSCHAPSDIER, "gezelschapsdier", FeitT_BaasjeVan_b426b44203ad67f1f7b46cf4b14a2bce_g.rolB_Gezelschapsdier_g, OBJT_HUISDIER
        );

        reg.registerFactType(
                FEIT_AANVAL_OP, "aanval op",
                FeitT_AanvalOp_f8f4b099fb25ae470cbb77005a2e0ae1_i.class,
                FeitT_AanvalOp_f8f4b099fb25ae470cbb77005a2e0ae1_i::new,
                ROL_DADER, "dader", FeitT_AanvalOp_f8f4b099fb25ae470cbb77005a2e0ae1_i.rolA_Dader_i, OBJT_ROOFDIER,
                ROL_SLACHTOFFER, "slachtoffer", FeitT_AanvalOp_f8f4b099fb25ae470cbb77005a2e0ae1_i.rolB_Slachtoffer_i, OBJT_PERSOON
        );

        reg.registerRuleContext(REGELGROEP_TESTREGELS1,
                universe -> new ReCo_Testregels1_3f952ef1dda93cc7c06fa54ffc9ee07a_0(universe, null));

        // ------------------------------------------------------------------
        // 3. TestModel 2 + TestRegels 2 (Enums + Hierarchy Roles + Object Creation)
        // ------------------------------------------------------------------
        StringToEnumReader<DomE_Vervoerswijze_4bb3d8a28f293cf27dc2335a75379bcb_i> vervoerswijzeReader =
                new StringToEnumReader<>(DomE_Vervoerswijze_4bb3d8a28f293cf27dc2335a75379bcb_i.class);
        EnumToStringWriter<DomE_Vervoerswijze_4bb3d8a28f293cf27dc2335a75379bcb_i> vervoerswijzeWriter =
                new EnumToStringWriter<>("valueString", Collections.emptyMap());

        reg.registerObjectType(
                OBJT_WERKNEMER, "Werknemer",
                ObjT_Werknemer_73e7c04c8a9bcbd26c2fca3d8c80b1d2_a.class,
                ObjT_Werknemer_73e7c04c8a9bcbd26c2fca3d8c80b1d2_a::new
        )
                .addAttribute(GEG + "4936105317114454756", "reist met",
                        ObjT_Werknemer_73e7c04c8a9bcbd26c2fca3d8c80b1d2_a.reistMet_a0, vervoerswijzeReader, vervoerswijzeWriter);

        reg.registerObjectType(
                OBJT_TEGEMOETKOMING, "TegemoetkomingObj",
                ObjT_Tegemoetkomingobj_7a35900153e10f51a0803cb2f3aec596_c.class,
                ObjT_Tegemoetkomingobj_7a35900153e10f51a0803cb2f3aec596_c::new
        )
                .addAttribute(GEG + "4936105317114451519", "bedrag",
                        ObjT_Tegemoetkomingobj_7a35900153e10f51a0803cb2f3aec596_c.bedrag_a2, numReader, numWriter);

        reg.registerFactType(
                FEIT_TEGEMOETKOMING, "tegemoetkoming",
                FeitT_Tegemoetkoming_5112b472f781f47a8ff094662a238fbb_e.class,
                FeitT_Tegemoetkoming_5112b472f781f47a8ff094662a238fbb_e::new,
                ROL_FORENS, "forens", FeitT_Tegemoetkoming_5112b472f781f47a8ff094662a238fbb_e.rolA_Forens_e, OBJT_WERKNEMER,
                ROL_TEGEMOETKOMING, "tegemoetkoming", FeitT_Tegemoetkoming_5112b472f781f47a8ff094662a238fbb_e.rolB_Tegemoetkoming_e, OBJT_TEGEMOETKOMING
        );

        reg.registerFactType(
                FEIT_ONDERKNUPPEL, "onderknuppel",
                FeitT_Onderknuppel_987a9afec9c65c8f5cbf0d88c20d1343_g.class,
                FeitT_Onderknuppel_987a9afec9c65c8f5cbf0d88c20d1343_g::new,
                ROL_RAPPORTERENDE, "rapporterende", FeitT_Onderknuppel_987a9afec9c65c8f5cbf0d88c20d1343_g.rolA_Rapporterende_g, OBJT_WERKNEMER,
                ROL_LEIDINGGEVENDE, "leidinggevende", FeitT_Onderknuppel_987a9afec9c65c8f5cbf0d88c20d1343_g.rolB_Leidinggevende_g, OBJT_WERKNEMER
        );

        reg.registerRuleContext(REGELGROEP_TESTREGELS2,
                universe -> new ReCo_Testregels2_ff69a5b436714de815b2e7a78aaa21ea_0(universe, null));

        // ------------------------------------------------------------------
        // 4. Huis (MConsistencyRule: "Een schuurtje is geen huis")
        // ------------------------------------------------------------------
        reg.registerObjectType(
                OBJT_HUIS, "Huis",
                ObjT_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_a.class,
                ObjT_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_a::new
        )
                .addAttribute(GEG + "5456517146936293408", "woonoppervlak",
                        ObjT_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_a.woonoppervlak_a0, numReader, numWriter)
                .addAttribute(GEG + "5456517146936293566", "aantal ramen",
                        ObjT_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_a.aantalRamen_b0, numReader, numWriter);

        reg.registerRuleContext(REGELGROEP_HUIS,
                universe -> new ReCo_Huis_cd1f2d7dbd86fa9c4c6963464e5cc09c_0(universe, null));

        // ------------------------------------------------------------------
        // 5. Condities + SamengesteldeCondities (MKenmerkKey + Count)
        // ------------------------------------------------------------------
        reg.registerObjectType(
                OBJT_BAK, "bak",
                ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.class,
                ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a::new
        )
                .addFeature(GEG + "3348627138562165736", "a", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.a_a0)
                .addFeature(GEG + "3348627138562166565", "b", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.b_b0)
                .addFeature(GEG + "3348627138562167210", "c", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.c_c0)
                .addFeature(GEG + "3348627138562169696", "d", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.d_d0)
                .addFeature(GEG + "3348627138562170963", "alle", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.alle_e0)
                .addFeature(GEG + "3348627138562192737", "geen", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.geen_f0)
                .addFeature(GEG + "3348627138562185553", "ten minste", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.tenMinste_g0)
                .addFeature(GEG + "3348627138562189831", "ten minste 2", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.tenMinste2_h0)
                .addFeature(GEG + "3348627138562185590", "ten hoogste", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.tenHoogste_i0)
                .addFeature(GEG + "3348627138562190838", "ten hoogste 2", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.tenHoogste2_j0)
                .addFeature(GEG + "3348627138562185632", "precies", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.precies_k0)
                .addFeature(GEG + "3348627138562188747", "precies 2", ObjT_Bak_0a751581d5e1b56c29c213ee06c99419_a.precies2_l0);

        reg.registerRuleContext(REGELGROEP_CONDITIES,
                universe -> new ReCo_Samengesteldeconditi_fa364d4a7cf8d618233418297350b07c_0(universe, null));

        // ------------------------------------------------------------------
        // 6. Beslistabellen_Test.ALEF2112 (Beslistabellen + Kenmerk + Rol + Enum)
        // ------------------------------------------------------------------
        StringToEnumReader<DomE_Domein1_f5cbc3b40be55cf88f1ce0b867da24f9_e> domein1Reader =
                new StringToEnumReader<>(DomE_Domein1_f5cbc3b40be55cf88f1ce0b867da24f9_e.class);
        EnumToStringWriter<DomE_Domein1_f5cbc3b40be55cf88f1ce0b867da24f9_e> domein1Writer =
                new EnumToStringWriter<>("valueString", Collections.emptyMap());

        reg.registerObjectType(
                OBJT_BT_OT, "ALEF2112 OT",
                ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.class,
                ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a::new
        )
                .addAttribute(BT + "6130036226008442516", "enumwaarde",
                        ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.enumwaarde_e0, domein1Reader, domein1Writer)
                .addAttribute(BT + "6130036226008442557", "booleanwaarde",
                        ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.booleanwaarde_f0, boolReader, boolWriter)
                .addFeature(BT + "6130036226008442384", "kenmerk1 enum", ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.kenmerk1Enum_a0)
                .addFeature(BT + "6130036226008442402", "kenmerk2 boolean", ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.kenmerk2Boolean_b0)
                .addFeature(BT + "6130036226008442968", "kenmerk3 enum", ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.kenmerk3Enum_c0)
                .addFeature(BT + "6130036226008443595", "kenmerk4 boolean", ObjT_Alef2112Ot_6ab2c2ba2a4b66863b85865c56a24838_a.kenmerk4Boolean_d0);

        reg.registerObjectType(
                OBJT_BT_KIND, "ALEF2112 OT Kind",
                ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.class,
                ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c::new
        )
                .addFeature(BT + "6130036226011395368", "kenmerk5", ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.kenmerk5_a2)
                .addAttribute(BT + "6130036226011395374", "k5 booleanwaarde",
                        ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.k5Booleanwaarde_b2, boolReader, boolWriter)
                .addAttribute(BT + "6130036226011395973", "k5 bt booleanwaarde",
                        ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.k5BtBooleanwaarde_c2, boolReader, boolWriter)
                .addAttribute(BT + "6130036226011395534", "rol booleanwaarde",
                        ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.rolBooleanwaarde_d2, boolReader, boolWriter)
                .addAttribute(BT + "6130036226011396004", "rol bt booleanwaarde",
                        ObjT_Alef2112OtKind_69d98a63022b60bcccdf3136099b7a45_c.rolBtBooleanwaarde_e2, boolReader, boolWriter);

        reg.registerFactType(
                FEIT_BT_OUDER_KIND, "rol ouder kind",
                FeitT_RolOuderKind_1e4e2adbd19e7ef85f467a16c49aefdc_g.class,
                FeitT_RolOuderKind_1e4e2adbd19e7ef85f467a16c49aefdc_g::new,
                ROL_BT_OUDER, "ouder", FeitT_RolOuderKind_1e4e2adbd19e7ef85f467a16c49aefdc_g.rolA_Ouder_g, OBJT_BT_OT,
                ROL_BT_KIND, "kind", FeitT_RolOuderKind_1e4e2adbd19e7ef85f467a16c49aefdc_g.rolB_Kind_g, OBJT_BT_KIND
        );

        reg.registerRuleContext(REGELGROEP_BESLISTABEL,
                universe -> new ReCo_Alef2112_regelgroep_436413f083b6359e9564367a7cddbe78_0(universe, null));

        // ------------------------------------------------------------------
        // 7. VerdelingMeerdereSnoeppotten (MDistributionRule + Verdeling)
        // ------------------------------------------------------------------
        reg.registerObjectType(
                OBJT_VERDELER, "Verdeler",
                ObjT_Verdeler_18b2d7a413bda878cf4883bb621c5b4d_a.class,
                ObjT_Verdeler_18b2d7a413bda878cf4883bb621c5b4d_a::new
        )
                .addAttribute(VRD + "5266023659380271825", "overgebleven snoepjes",
                        ObjT_Verdeler_18b2d7a413bda878cf4883bb621c5b4d_a.overgeblevenSnoepjes_a0, numReader, numWriter);

        reg.registerObjectType(
                OBJT_SNOEPPOT, "Snoeppot",
                ObjT_Snoeppot_fd14e93cfd41ee98489ba72858ddcf3c_c.class,
                ObjT_Snoeppot_fd14e93cfd41ee98489ba72858ddcf3c_c::new
        )
                .addAttribute(VRD + "5266023659380246632", "aantal snoepjes",
                        ObjT_Snoeppot_fd14e93cfd41ee98489ba72858ddcf3c_c.aantalSnoepjes_a2, numReader, numWriter)
                .addAttribute(VRD + "5266023659380246657", "rest",
                        ObjT_Snoeppot_fd14e93cfd41ee98489ba72858ddcf3c_c.rest_b2, numReader, numWriter);

        reg.registerObjectType(
                OBJT_ONTVANGER, "Ontvanger",
                ObjT_Ontvanger_c36d3f9062a130bde762c0fac35da5e7_e.class,
                ObjT_Ontvanger_c36d3f9062a130bde762c0fac35da5e7_e::new
        )
                .addAttribute(VRD + "5266023659380246715", "aantal ontvangen snoepjes",
                        ObjT_Ontvanger_c36d3f9062a130bde762c0fac35da5e7_e.aantalOntvangenSnoepjes_a4, numReader, numWriter)
                .addAttribute(VRD + "6202978809786144965", "sort2",
                        ObjT_Ontvanger_c36d3f9062a130bde762c0fac35da5e7_e.sort2_b4, numReader, numWriter)
                .addAttribute(VRD + "5266023659380246744", "leeftijd",
                        ObjT_Ontvanger_c36d3f9062a130bde762c0fac35da5e7_e.leeftijd_c4, numReader, numWriter);

        reg.registerFactType(
                FEIT_SNOEPPOT_VAN_VERDELER, "Snoeppot van verdeler",
                FeitT_SnoeppotVanVerdeler_873351e5edcc9b3e40318e35db1f201c_g.class,
                FeitT_SnoeppotVanVerdeler_873351e5edcc9b3e40318e35db1f201c_g::new,
                ROL_EIGENAAR, "eigenaar", FeitT_SnoeppotVanVerdeler_873351e5edcc9b3e40318e35db1f201c_g.rolA_Eigenaar_g, OBJT_VERDELER,
                ROL_SNOEPPOT, "snoeppot", FeitT_SnoeppotVanVerdeler_873351e5edcc9b3e40318e35db1f201c_g.rolB_Snoeppot_g, OBJT_SNOEPPOT
        );

        reg.registerFactType(
                FEIT_ONTVANGERRS, "Ontvangerrs",
                FeitT_Ontvangerrs_fa1c6c41a94814a97299bafff78261d5_i.class,
                FeitT_Ontvangerrs_fa1c6c41a94814a97299bafff78261d5_i::new,
                ROL_VERDELER, "verdeler", FeitT_Ontvangerrs_fa1c6c41a94814a97299bafff78261d5_i.rolA_Verdeler_i, OBJT_VERDELER,
                ROL_ONTVANGER, "ontvanger", FeitT_Ontvangerrs_fa1c6c41a94814a97299bafff78261d5_i.rolB_Ontvanger_i, OBJT_ONTVANGER
        );

        reg.registerRuleContext(REGELGROEP_VERDELING,
                universe -> new ReCo_Verdeling_fa053de14ff9f2d9fb74fba398d2baed_0(universe, null));

        return reg;
    }
}
