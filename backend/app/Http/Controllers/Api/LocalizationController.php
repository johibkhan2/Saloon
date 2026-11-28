<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Language;
use App\Models\Translation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LocalizationController extends Controller
{
    /**
     * Default languages catalog.
     */
    protected array $defaultLanguages = [{"code": "en", "name": "English", "native": "English", "flag": "\ud83c\uddec\ud83c\udde7", "direction": "ltr", "is_default": true}, {"code": "es", "name": "Spanish", "native": "Espa\u00f1ol", "flag": "\ud83c\uddea\ud83c\uddf8", "direction": "ltr", "is_default": false}, {"code": "fr", "name": "French", "native": "Fran\u00e7ais", "flag": "\ud83c\uddeb\ud83c\uddf7", "direction": "ltr", "is_default": false}, {"code": "de", "name": "German", "native": "Deutsch", "flag": "\ud83c\udde9\ud83c\uddea", "direction": "ltr", "is_default": false}, {"code": "ar", "name": "Arabic", "native": "\u0627\u0644\u0639\u0631\u0628\u064a\u0629", "flag": "\ud83c\uddf8\ud83c\udde6", "direction": "rtl", "is_default": false}, {"code": "hi", "name": "Hindi", "native": "\u0939\u093f\u0928\u094d\u0926\u0940", "flag": "\ud83c\uddee\ud83c\uddf3", "direction": "ltr", "is_default": false}, {"code": "ja", "name": "Japanese", "native": "\u65e5\u672c\u8a9e", "flag": "\ud83c\uddef\ud83c\uddf5", "direction": "ltr", "is_default": false}, {"code": "zh", "name": "Chinese", "native": "\u4e2d\u6587 (\u7b80\u4f53)", "flag": "\ud83c\udde8\ud83c\uddf3", "direction": "ltr", "is_default": false}, {"code": "pt", "name": "Portuguese", "native": "Portugu\u00eas", "flag": "\ud83c\udde7\ud83c\uddf7", "direction": "ltr", "is_default": false}, {"code": "it", "name": "Italian", "native": "Italiano", "flag": "\ud83c\uddee\ud83c\uddf9", "direction": "ltr", "is_default": false}, {"code": "ru", "name": "Russian", "native": "\u0420\u0443\u0441\u0441\u043a\u0438\u0439", "flag": "\ud83c\uddf7\ud83c\uddfa", "direction": "ltr", "is_default": false}];

    /**
     * Default dictionary translations for UI.
     */
    protected array $seedTranslations = {"en": {"app_title": "Application Portal", "nav_dashboard": "Dashboard", "nav_records": "Data Modules", "nav_localization": "Languages & Labels", "btn_new_record": "New Record", "btn_save": "Save Record", "btn_cancel": "Cancel", "btn_delete": "Delete", "btn_edit": "Edit", "search_placeholder": "Search records in real-time...", "status_active": "Active", "status_completed": "Completed", "status_pending": "Pending", "sign_in": "Sign In", "sign_out": "Sign Out", "language_selector": "Language", "records_count": "Total Records", "actions": "Actions", "save_translations": "Save Translations", "translation_updated": "Translations updated successfully!"}, "es": {"app_title": "Portal de la Aplicaci\u00f3n", "nav_dashboard": "Panel de Control", "nav_records": "M\u00f3dulos de Datos", "nav_localization": "Idiomas y Etiquetas", "btn_new_record": "Nuevo Registro", "btn_save": "Guardar Registro", "btn_cancel": "Cancelar", "btn_delete": "Eliminar", "btn_edit": "Editar", "search_placeholder": "Buscar registros en tiempo real...", "status_active": "Activo", "status_completed": "Completado", "status_pending": "Pendiente", "sign_in": "Iniciar Sesi\u00f3n", "sign_out": "Cerrar Sesi\u00f3n", "language_selector": "Idioma", "records_count": "Registros Totales", "actions": "Acciones", "save_translations": "Guardar Traducciones", "translation_updated": "\u00a1Traducciones actualizadas con \u00e9xito!"}, "fr": {"app_title": "Portail d'Application", "nav_dashboard": "Tableau de Bord", "nav_records": "Modules de Donn\u00e9es", "nav_localization": "Langues et Libell\u00e9s", "btn_new_record": "Nouveau Dossier", "btn_save": "Enregistrer", "btn_cancel": "Annuler", "btn_delete": "Supprimer", "btn_edit": "Modifier", "search_placeholder": "Rechercher en temps r\u00e9el...", "status_active": "Actif", "status_completed": "Termin\u00e9", "status_pending": "En Attente", "sign_in": "Connexion", "sign_out": "D\u00e9connexion", "language_selector": "Langue", "records_count": "Nombre d'enregistrements", "actions": "Actions", "save_translations": "Enregistrer les traductions", "translation_updated": "Traductions mises \u00e0 jour avec succ\u00e8s !"}, "de": {"app_title": "Anwendungsportal", "nav_dashboard": "\u00dcbersicht", "nav_records": "Datenmodule", "nav_localization": "Sprachen & Bezeichnungen", "btn_new_record": "Neuer Eintrag", "btn_save": "Speichern", "btn_cancel": "Abbrechen", "btn_delete": "L\u00f6schen", "btn_edit": "Bearbeiten", "search_placeholder": "Echtzeitsuche...", "status_active": "Aktiv", "status_completed": "Abgeschlossen", "status_pending": "Ausstehend", "sign_in": "Anmelden", "sign_out": "Abmelden", "language_selector": "Sprache", "records_count": "Gesamteintr\u00e4ge", "actions": "Aktionen", "save_translations": "\u00dcbersetzungen speichern", "translation_updated": "\u00dcbersetzungen erfolgreich aktualisiert!"}, "ar": {"app_title": "\u0628\u0648\u0627\u0628\u0629 \u0627\u0644\u062a\u0637\u0628\u064a\u0642", "nav_dashboard": "\u0644\u0648\u062d\u0629 \u0627\u0644\u0642\u064a\u0627\u062f\u0629", "nav_records": "\u0648\u062d\u062f\u0627\u062a \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a", "nav_localization": "\u0627\u0644\u0644\u063a\u0627\u062a \u0648\u0627\u0644\u062a\u0633\u0645\u064a\u0627\u062a", "btn_new_record": "\u0633\u062c\u0644 \u062c\u062f\u064a\u062f", "btn_save": "\u062d\u0641\u0638 \u0627\u0644\u0633\u062c\u0644", "btn_cancel": "\u0625\u0644\u063a\u0627\u0621", "btn_delete": "\u062d\u0630\u0641", "btn_edit": "\u062a\u0639\u062f\u064a\u0644", "search_placeholder": "\u0627\u0644\u0628\u062d\u062b \u0641\u064a \u0627\u0644\u0633\u062c\u0644\u0627\u062a \u0641\u064a \u0627\u0644\u0648\u0642\u062a \u0627\u0644\u062d\u0642\u064a\u0642\u064a...", "status_active": "\u0646\u0634\u0637", "status_completed": "\u0645\u0643\u062a\u0645\u0644", "status_pending": "\u0642\u064a\u062f \u0627\u0644\u0627\u0646\u062a\u0638\u0627\u0631", "sign_in": "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644", "sign_out": "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c", "language_selector": "\u0627\u0644\u0644\u063a\u0629", "records_count": "\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0633\u062c\u0644\u0627\u062a", "actions": "\u0627\u0644\u0625\u062c\u0631\u0627\u0621\u0627\u062a", "save_translations": "\u062d\u0641\u0638 \u0627\u0644\u062a\u0631\u062c\u0645\u0627\u062a", "translation_updated": "\u062a\u0645 \u062a\u062d\u062f\u064a\u062b \u0627\u0644\u062a\u0631\u062c\u0645\u0627\u062a \u0628\u0646\u062c\u0627\u062d!"}, "hi": {"app_title": "\u090f\u092a\u094d\u0932\u093f\u0915\u0947\u0936\u0928 \u092a\u094b\u0930\u094d\u091f\u0932", "nav_dashboard": "\u0921\u0948\u0936\u092c\u094b\u0930\u094d\u0921", "nav_records": "\u0921\u0947\u091f\u093e \u092e\u0949\u0921\u094d\u092f\u0942\u0932", "nav_localization": "\u092d\u093e\u0937\u093e\u090f\u0901 \u0914\u0930 \u0932\u0947\u092c\u0932", "btn_new_record": "\u0928\u092f\u093e \u0930\u093f\u0915\u0949\u0930\u094d\u0921", "btn_save": "\u0930\u093f\u0915\u0949\u0930\u094d\u0921 \u0938\u0939\u0947\u091c\u0947\u0902", "btn_cancel": "\u0930\u0926\u094d\u0926 \u0915\u0930\u0947\u0902", "btn_delete": "\u0939\u091f\u093e\u090f\u0902", "btn_edit": "\u0938\u0902\u092a\u093e\u0926\u093f\u0924 \u0915\u0930\u0947\u0902", "search_placeholder": "\u0935\u093e\u0938\u094d\u0924\u0935\u093f\u0915 \u0938\u092e\u092f \u092e\u0947\u0902 \u0916\u094b\u091c\u0947\u0902...", "status_active": "\u0938\u0915\u094d\u0930\u093f\u092f", "status_completed": "\u092a\u0942\u0930\u094d\u0923", "status_pending": "\u0932\u0902\u092c\u093f\u0924", "sign_in": "\u0938\u093e\u0907\u0928 \u0907\u0928 \u0915\u0930\u0947\u0902", "sign_out": "\u0938\u093e\u0907\u0928 \u0906\u0909\u091f", "language_selector": "\u092d\u093e\u0937\u093e", "records_count": "\u0915\u0941\u0932 \u0930\u093f\u0915\u0949\u0930\u094d\u0921", "actions": "\u0915\u093e\u0930\u094d\u0930\u0935\u093e\u0907\u092f\u093e\u0902", "save_translations": "\u0905\u0928\u0941\u0935\u093e\u0926 \u0938\u0939\u0947\u091c\u0947\u0902", "translation_updated": "\u0905\u0928\u0941\u0935\u093e\u0926 \u0938\u092b\u0932\u0924\u093e\u092a\u0942\u0930\u094d\u0935\u0915 \u0905\u092a\u0921\u0947\u091f \u0915\u093f\u090f \u0917\u090f!"}, "ja": {"app_title": "\u30a2\u30d7\u30ea\u30b1\u30fc\u30b7\u30e7\u30f3\u30dd\u30fc\u30bf\u30eb", "nav_dashboard": "\u30c0\u30c3\u30b7\u30e5\u30dc\u30fc\u30c9", "nav_records": "\u30c7\u30fc\u30bf\u30e2\u30b8\u30e5\u30fc\u30eb", "nav_localization": "\u8a00\u8a9e\u3068\u30e9\u30d9\u30eb\u8a2d\u5b9a", "btn_new_record": "\u65b0\u898f\u4f5c\u6210", "btn_save": "\u4fdd\u5b58\u3059\u308b", "btn_cancel": "\u30ad\u30e3\u30f3\u30bb\u30eb", "btn_delete": "\u524a\u9664", "btn_edit": "\u7de8\u96c6", "search_placeholder": "\u30ea\u30a2\u30eb\u30bf\u30a4\u30e0\u691c\u7d22...", "status_active": "\u6709\u52b9", "status_completed": "\u5b8c\u4e86", "status_pending": "\u4fdd\u7559\u4e2d", "sign_in": "\u30b5\u30a4\u30f3\u30a4\u30f3", "sign_out": "\u30b5\u30a4\u30f3\u30a2\u30a6\u30c8", "language_selector": "\u8a00\u8a9e", "records_count": "\u30ec\u30b3\u30fc\u30c9\u7dcf\u6570", "actions": "\u64cd\u4f5c", "save_translations": "\u7ffb\u8a33\u3092\u4fdd\u5b58", "translation_updated": "\u7ffb\u8a33\u304c\u6b63\u5e38\u306b\u66f4\u65b0\u3055\u308c\u307e\u3057\u305f\uff01"}, "zh": {"app_title": "\u5e94\u7528\u7cfb\u7edf\u95e8\u6237", "nav_dashboard": "\u4eea\u8868\u677f", "nav_records": "\u6570\u636e\u6a21\u5757", "nav_localization": "\u591a\u8bed\u8a00\u4e0e\u6807\u7b7e\u914d\u7f6e", "btn_new_record": "\u65b0\u5efa\u8bb0\u5f55", "btn_save": "\u4fdd\u5b58\u8bb0\u5f55", "btn_cancel": "\u53d6\u6d88", "btn_delete": "\u5220\u9664", "btn_edit": "\u7f16\u8f91", "search_placeholder": "\u5b9e\u65f6\u641c\u7d22\u8bb0\u5f55...", "status_active": "\u6fc0\u6d3b", "status_completed": "\u5df2\u5b8c\u6210", "status_pending": "\u5904\u7406\u4e2d", "sign_in": "\u767b\u5f55", "sign_out": "\u9000\u51fa\u767b\u5f55", "language_selector": "\u8bed\u8a00", "records_count": "\u8bb0\u5f55\u603b\u6570", "actions": "\u64cd\u4f5c", "save_translations": "\u4fdd\u5b58\u7ffb\u8bd1\u914d\u7f6e", "translation_updated": "\u7ffb\u8bd1\u914d\u7f6e\u4fdd\u5b58\u6210\u529f\uff01"}};

    /**
     * Get all supported languages.
     */
    public function getLanguages(): JsonResponse
    {
        $languages = Language::all();
        if ($languages->isEmpty()) {
            return response()->json([
                'status' => 'success',
                'languages' => $this->defaultLanguages,
                'default' => 'en'
            ]);
        }

        return response()->json([
            'status' => 'success',
            'languages' => $languages,
            'default' => $languages->where('is_default', true)->first()->code ?? 'en'
        ]);
    }

    /**
     * Get dictionary translation key-value map for a given locale.
     */
    public function getTranslations(string $locale): JsonResponse
    {
        $dbTranslations = Translation::where('locale', $locale)->pluck('value', 'key')->toArray();
        $fallback = $this->seedTranslations[$locale] ?? ($this->seedTranslations['en'] ?? []);
        $merged = array_merge($fallback, $dbTranslations);

        return response()->json([
            'status' => 'success',
            'locale' => $locale,
            'translations' => $merged
        ]);
    }

    /**
     * Update label values for a particular language from UI.
     */
    public function updateTranslations(Request $request, string $locale): JsonResponse
    {
        $translations = $request->input('translations', []);
        $updated = [];

        foreach ($translations as $key => $value) {
            $record = Translation::updateOrCreate(
                ['locale' => $locale, 'group' => 'ui', 'key' => $key],
                ['value' => $value]
            );
            $updated[$key] = $value;
        }

        return response()->json([
            'status' => 'success',
            'message' => "Successfully updated translations for locale [{$locale}]",
            'locale' => $locale,
            'updated_count' => count($updated),
            'translations' => $updated
        ]);
    }

    /**
     * Switch active language session or preference.
     */
    public function switchLocale(Request $request): JsonResponse
    {
        $locale = $request->input('locale', 'en');
        session(['locale' => $locale]);
        app()->setLocale($locale);

        return response()->json([
            'status' => 'success',
            'message' => "Active locale switched to [{$locale}]",
            'locale' => $locale
        ]);
    }
}
