<?php
declare(strict_types=1);

@ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

const DEFAULT_AIRPORT_PRESET = [
    'icao' => 'LEMD',
    'iata' => 'MAD',
    'name' => 'Adolfo Suárez Madrid-Barajas',
    'lat' => 40.488,
    'lon' => -3.567,
    'elevationFt' => 2001,
];

function get_airport_presets(): array
{
    static $cache = null;
    if ($cache !== null) {
        return $cache;
    }
    $catalogPath = __DIR__ . '/airports.json';
    if (is_file($catalogPath)) {
        $raw = @file_get_contents($catalogPath);
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded) && !empty($decoded)) {
                $cache = $decoded;
                return $cache;
            }
        }
    }
    $cache = ['LEMD' => DEFAULT_AIRPORT_PRESET];
    return $cache;
}

function resolve_airport_preset(?string $rawCode): array
{
    $presets = get_airport_presets();
    if ($rawCode !== null) {
        $clean = strtoupper(trim($rawCode));
        if (preg_match('/^[A-Z0-9]{3,4}$/', $clean) === 1) {
            if (isset($presets[$clean]) && is_array($presets[$clean])) {
                return $presets[$clean];
            }
            foreach ($presets as $preset) {
                if (is_array($preset) && (($preset['iata'] ?? '') === $clean)) {
                    return $preset;
                }
            }
        }
    }
    return $presets['LEMD'] ?? DEFAULT_AIRPORT_PRESET;
}

function send_json(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (!extension_loaded('curl')) {
    send_json(500, ['error' => 'La extensión PHP cURL es necesaria para consultar las fuentes en vivo.']);
}

$CONFIG = [];
$configFile = __DIR__ . '/config.php';
if (is_file($configFile)) {
    $loaded = require $configFile;
    if (is_array($loaded)) {
        $CONFIG = $loaded;
    }
}

function get_cfg(string $key): string
{
    global $CONFIG;
    if (isset($CONFIG[$key]) && is_string($CONFIG[$key]) && trim($CONFIG[$key]) !== '') {
        return trim($CONFIG[$key]);
    }
    $envVal = getenv($key);
    return is_string($envVal) ? trim($envVal) : '';
}

function get_cache_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    $localDir = __DIR__ . '/cache';
    if ((is_dir($localDir) || @mkdir($localDir, 0755, true)) && is_writable($localDir)) {
        $dir = $localDir;
        return $dir;
    }
    $tmpDir = rtrim(sys_get_temp_dir(), '/\\') . '/openradar3d_cache';
    if (!is_dir($tmpDir)) {
        @mkdir($tmpDir, 0755, true);
    }
    $dir = $tmpDir;
    return $dir;
}

function cache_get(string $key, int $ttlSeconds): ?array
{
    $file = get_cache_dir() . '/' . sha1($key) . '.json';
    if (!is_file($file)) {
        return null;
    }
    $mtime = @filemtime($file);
    if ($mtime === false || (time() - $mtime) >= $ttlSeconds) {
        return null;
    }
    $raw = @file_get_contents($file);
    if ($raw === false) {
        return null;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function cache_set(string $key, array $data): void
{
    $file = get_cache_dir() . '/' . sha1($key) . '.json';
    $encoded = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded !== false) {
        @file_put_contents($file, $encoded, LOCK_EX);
    }
}

function cache_delete(string $key): void
{
    $file = get_cache_dir() . '/' . sha1($key) . '.json';
    if (is_file($file)) {
        @unlink($file);
    }
}

function get_cooldown(string $provider): ?array
{
    $entry = cache_get('cooldown:' . $provider, 300);
    if (!$entry || !isset($entry['until']) || !is_string($entry['reason'] ?? null)) {
        return null;
    }
    if ((int)$entry['until'] <= time()) {
        return null;
    }
    return $entry;
}

function set_cooldown(string $provider, int $seconds, string $reason): void
{
    cache_set('cooldown:' . $provider, [
        'until' => time() + $seconds,
        'reason' => $reason,
    ]);
}

function clear_cooldown(string $provider): void
{
    cache_delete('cooldown:' . $provider);
}

const AIRLINE_PREFIXES = [
    'IBE' => ['name' => 'Iberia', 'color' => '#D7192D', 'iata' => 'IB'],
    'IBS' => ['name' => 'Iberia Express', 'color' => '#E11D48', 'iata' => 'I2'],
    'ANE' => ['name' => 'Air Nostrum', 'color' => '#B91C1C', 'iata' => 'YW'],
    'IBB' => ['name' => 'Binter Canarias', 'color' => '#16A34A', 'iata' => 'NT'],
    'AEA' => ['name' => 'Air Europa', 'color' => '#0284C7', 'iata' => 'UX'],
    'RYR' => ['name' => 'Ryanair', 'color' => '#073590', 'iata' => 'FR'],
    'RUK' => ['name' => 'Ryanair UK', 'color' => '#073590', 'iata' => 'RK'],
    'MAY' => ['name' => 'Malta Air (Ryanair)', 'color' => '#073590', 'iata' => 'MW'],
    'LDA' => ['name' => 'Lauda Europe', 'color' => '#DC2626', 'iata' => 'LW'],
    'VLG' => ['name' => 'Vueling', 'color' => '#FACC15', 'iata' => 'VY'],
    'VOE' => ['name' => 'Volotea', 'color' => '#DC2626', 'iata' => 'V7'],
    'LVL' => ['name' => 'LEVEL', 'color' => '#16A34A', 'iata' => 'LL'],
    'WFL' => ['name' => 'World2Fly', 'color' => '#0284C7', 'iata' => '2W'],
    'PLM' => ['name' => 'Wamos Air', 'color' => '#0EA5E9', 'iata' => 'EB'],
    'WZZ' => ['name' => 'Wizz Air', 'color' => '#C026D3', 'iata' => 'W6'],
    'WMT' => ['name' => 'Wizz Air Malta', 'color' => '#C026D3', 'iata' => 'W4'],
    'WUK' => ['name' => 'Wizz Air UK', 'color' => '#C026D3', 'iata' => 'W9'],
    'EJU' => ['name' => 'easyJet Europe', 'color' => '#F97316', 'iata' => 'EC'],
    'EZY' => ['name' => 'easyJet', 'color' => '#F97316', 'iata' => 'U2'],
    'EZS' => ['name' => 'easyJet Switzerland', 'color' => '#F97316', 'iata' => 'DS'],
    'BAW' => ['name' => 'British Airways', 'color' => '#1D4ED8', 'iata' => 'BA'],
    'CFE' => ['name' => 'BA CityFlyer', 'color' => '#1D4ED8', 'iata' => 'CJ'],
    'EXS' => ['name' => 'Jet2', 'color' => '#DC2626', 'iata' => 'LS'],
    'TOM' => ['name' => 'TUI Airways', 'color' => '#0EA5E9', 'iata' => 'BY'],
    'TUI' => ['name' => 'TUIfly', 'color' => '#0EA5E9', 'iata' => 'X3'],
    'TFL' => ['name' => 'TUI fly Netherlands', 'color' => '#0EA5E9', 'iata' => 'OR'],
    'JAF' => ['name' => 'TUI fly Belgium', 'color' => '#0EA5E9', 'iata' => 'TB'],
    'AFR' => ['name' => 'Air France', 'color' => '#1E3A8A', 'iata' => 'AF'],
    'HOP' => ['name' => 'Air France Hop', 'color' => '#1E3A8A', 'iata' => 'A5'],
    'TVF' => ['name' => 'Transavia France', 'color' => '#16A34A', 'iata' => 'TO'],
    'TRA' => ['name' => 'Transavia', 'color' => '#16A34A', 'iata' => 'HV'],
    'DLH' => ['name' => 'Lufthansa', 'color' => '#F59E0B', 'iata' => 'LH'],
    'CLH' => ['name' => 'Lufthansa CityLine', 'color' => '#F59E0B', 'iata' => 'CL'],
    'OCN' => ['name' => 'Discover Airlines', 'color' => '#0284C7', 'iata' => '4Y'],
    'EWG' => ['name' => 'Eurowings', 'color' => '#9D174D', 'iata' => 'EW'],
    'CFG' => ['name' => 'Condor', 'color' => '#F59E0B', 'iata' => 'DE'],
    'KLM' => ['name' => 'KLM', 'color' => '#0EA5E9', 'iata' => 'KL'],
    'KLC' => ['name' => 'KLM Cityhopper', 'color' => '#0EA5E9', 'iata' => 'WA'],
    'TAP' => ['name' => 'TAP Air Portugal', 'color' => '#16A34A', 'iata' => 'TP'],
    'PGA' => ['name' => 'Portugália (TAP Express)', 'color' => '#16A34A', 'iata' => 'NI'],
    'RZO' => ['name' => 'Azores Airlines', 'color' => '#0284C7', 'iata' => 'S4'],
    'SWR' => ['name' => 'SWISS', 'color' => '#DC2626', 'iata' => 'LX'],
    'EDW' => ['name' => 'Edelweiss Air', 'color' => '#DC2626', 'iata' => 'WK'],
    'AUA' => ['name' => 'Austrian Airlines', 'color' => '#EF4444', 'iata' => 'OS'],
    'ITY' => ['name' => 'ITA Airways', 'color' => '#1D4ED8', 'iata' => 'AZ'],
    'NOS' => ['name' => 'Neos', 'color' => '#0EA5E9', 'iata' => 'NO'],
    'BEL' => ['name' => 'Brussels Airlines', 'color' => '#1E40AF', 'iata' => 'SN'],
    'LGL' => ['name' => 'Luxair', 'color' => '#0EA5E9', 'iata' => 'LG'],
    'SAS' => ['name' => 'SAS', 'color' => '#2563EB', 'iata' => 'SK'],
    'NOZ' => ['name' => 'Norwegian', 'color' => '#DC2626', 'iata' => 'DY'],
    'NSZ' => ['name' => 'Norwegian Air Sweden', 'color' => '#DC2626', 'iata' => 'D8'],
    'FIN' => ['name' => 'Finnair', 'color' => '#1E3A8A', 'iata' => 'AY'],
    'ICE' => ['name' => 'Icelandair', 'color' => '#1D4ED8', 'iata' => 'FI'],
    'EIN' => ['name' => 'Aer Lingus', 'color' => '#059669', 'iata' => 'EI'],
    'LOT' => ['name' => 'LOT Polish Airlines', 'color' => '#1E3A8A', 'iata' => 'LO'],
    'TVS' => ['name' => 'Smartwings', 'color' => '#F97316', 'iata' => 'QS'],
    'CSA' => ['name' => 'Czech Airlines', 'color' => '#DC2626', 'iata' => 'OK'],
    'BTI' => ['name' => 'airBaltic', 'color' => '#65A30D', 'iata' => 'BT'],
    'AEE' => ['name' => 'Aegean Airlines', 'color' => '#1D4ED8', 'iata' => 'A3'],
    'ROT' => ['name' => 'TAROM', 'color' => '#1D4ED8', 'iata' => 'RO'],
    'CTN' => ['name' => 'Croatia Airlines', 'color' => '#1D4ED8', 'iata' => 'OU'],
    'ASL' => ['name' => 'Air Serbia', 'color' => '#DC2626', 'iata' => 'JU'],
    'THY' => ['name' => 'Turkish Airlines', 'color' => '#DC2626', 'iata' => 'TK'],
    'PGT' => ['name' => 'Pegasus Airlines', 'color' => '#FACC15', 'iata' => 'PC'],
    'SXS' => ['name' => 'SunExpress', 'color' => '#F97316', 'iata' => 'XQ'],
    'UAE' => ['name' => 'Emirates', 'color' => '#B91C1C', 'iata' => 'EK'],
    'QTR' => ['name' => 'Qatar Airways', 'color' => '#7F1D1D', 'iata' => 'QR'],
    'ETD' => ['name' => 'Etihad Airways', 'color' => '#CA8A04', 'iata' => 'EY'],
    'SVA' => ['name' => 'Saudia', 'color' => '#15803D', 'iata' => 'SV'],
    'RJA' => ['name' => 'Royal Jordanian', 'color' => '#B91C1C', 'iata' => 'RJ'],
    'ELY' => ['name' => 'El Al', 'color' => '#1D4ED8', 'iata' => 'LY'],
    'MSR' => ['name' => 'EgyptAir', 'color' => '#1E3A8A', 'iata' => 'MS'],
    'RAM' => ['name' => 'Royal Air Maroc', 'color' => '#DC2626', 'iata' => 'AT'],
    'MAC' => ['name' => 'Air Arabia Maroc', 'color' => '#DC2626', 'iata' => '3O'],
    'TAR' => ['name' => 'Tunisair', 'color' => '#DC2626', 'iata' => 'TU'],
    'DAH' => ['name' => 'Air Algérie', 'color' => '#DC2626', 'iata' => 'AH'],
    'ETH' => ['name' => 'Ethiopian Airlines', 'color' => '#15803D', 'iata' => 'ET'],
    'AAL' => ['name' => 'American Airlines', 'color' => '#2563EB', 'iata' => 'AA'],
    'DAL' => ['name' => 'Delta Air Lines', 'color' => '#1E3A8A', 'iata' => 'DL'],
    'UAL' => ['name' => 'United Airlines', 'color' => '#0284C7', 'iata' => 'UA'],
    'SWA' => ['name' => 'Southwest Airlines', 'color' => '#2563EB', 'iata' => 'WN'],
    'JBU' => ['name' => 'JetBlue', 'color' => '#1D4ED8', 'iata' => 'B6'],
    'ASA' => ['name' => 'Alaska Airlines', 'color' => '#0284C7', 'iata' => 'AS'],
    'ACA' => ['name' => 'Air Canada', 'color' => '#DC2626', 'iata' => 'AC'],
    'TSC' => ['name' => 'Air Transat', 'color' => '#0284C7', 'iata' => 'TS'],
    'WJA' => ['name' => 'WestJet', 'color' => '#0EA5E9', 'iata' => 'WS'],
    'AMX' => ['name' => 'Aeroméxico', 'color' => '#1E3A8A', 'iata' => 'AM'],
    'AVA' => ['name' => 'Avianca', 'color' => '#DC2626', 'iata' => 'AV'],
    'CMP' => ['name' => 'Copa Airlines', 'color' => '#0284C7', 'iata' => 'CM'],
    'LAN' => ['name' => 'LATAM Airlines', 'color' => '#4F46E5', 'iata' => 'LA'],
    'LPE' => ['name' => 'LATAM Perú', 'color' => '#4F46E5', 'iata' => 'LP'],
    'TAM' => ['name' => 'LATAM Brasil', 'color' => '#4F46E5', 'iata' => 'JJ'],
    'AZU' => ['name' => 'Azul', 'color' => '#0284C7', 'iata' => 'AD'],
    'GLO' => ['name' => 'GOL', 'color' => '#F97316', 'iata' => 'G3'],
    'ARG' => ['name' => 'Aerolíneas Argentinas', 'color' => '#38BDF8', 'iata' => 'AR'],
    'BOV' => ['name' => 'Boliviana de Aviación', 'color' => '#1D4ED8', 'iata' => 'OB'],
    'PUE' => ['name' => 'Plus Ultra', 'color' => '#E11D48', 'iata' => 'PU'],
    'EVE' => ['name' => 'Iberojet', 'color' => '#0EA5E9', 'iata' => 'E9'],
    'SWT' => ['name' => 'Swiftair', 'color' => '#1D4ED8', 'iata' => 'WT'],
    'CCA' => ['name' => 'Air China', 'color' => '#DC2626', 'iata' => 'CA'],
    'CES' => ['name' => 'China Eastern', 'color' => '#1D4ED8', 'iata' => 'MU'],
    'CSN' => ['name' => 'China Southern', 'color' => '#0284C7', 'iata' => 'CZ'],
    'CHH' => ['name' => 'Hainan Airlines', 'color' => '#DC2626', 'iata' => 'HU'],
    'CPA' => ['name' => 'Cathay Pacific', 'color' => '#059669', 'iata' => 'CX'],
    'KAL' => ['name' => 'Korean Air', 'color' => '#38BDF8', 'iata' => 'KE'],
    'ANA' => ['name' => 'ANA', 'color' => '#1D4ED8', 'iata' => 'NH'],
    'JAL' => ['name' => 'Japan Airlines', 'color' => '#DC2626', 'iata' => 'JL'],
    'SIA' => ['name' => 'Singapore Airlines', 'color' => '#CA8A04', 'iata' => 'SQ'],
    'QFA' => ['name' => 'Qantas', 'color' => '#DC2626', 'iata' => 'QF'],
    'DHL' => ['name' => 'DHL Air', 'color' => '#EAB308', 'iata' => 'D0'],
    'BCS' => ['name' => 'European Air Transport (DHL)', 'color' => '#EAB308', 'iata' => 'QY'],
    'UPS' => ['name' => 'UPS Airlines', 'color' => '#92400E', 'iata' => '5X'],
    'FDX' => ['name' => 'FedEx Express', 'color' => '#7C3AED', 'iata' => 'FX'],
    'DGC' => ['name' => 'Dirección General de Tráfico', 'color' => '#EAB308'],
    'AME' => ['name' => 'Ejército del Aire y del Espacio', 'color' => '#64748B'],
];

const ICAO_AIRCRAFT_MODELS = [
    'A318' => 'Airbus A318',
    'A319' => 'Airbus A319',
    'A19N' => 'Airbus A319neo',
    'A320' => 'Airbus A320',
    'A20N' => 'Airbus A320neo',
    'A321' => 'Airbus A321',
    'A21N' => 'Airbus A321neo',
    'A332' => 'Airbus A330-200',
    'A333' => 'Airbus A330-300',
    'A338' => 'Airbus A330-800neo',
    'A339' => 'Airbus A330-900neo',
    'A343' => 'Airbus A340-300',
    'A346' => 'Airbus A340-600',
    'A359' => 'Airbus A350-900',
    'A35K' => 'Airbus A350-1000',
    'A388' => 'Airbus A380-800',
    'BCS1' => 'Airbus A220-100',
    'BCS3' => 'Airbus A220-300',
    'B733' => 'Boeing 737-300',
    'B734' => 'Boeing 737-400',
    'B735' => 'Boeing 737-500',
    'B736' => 'Boeing 737-600',
    'B737' => 'Boeing 737-700',
    'B738' => 'Boeing 737-800',
    'B739' => 'Boeing 737-900',
    'B37M' => 'Boeing 737 MAX 7',
    'B38M' => 'Boeing 737 MAX 8',
    'B39M' => 'Boeing 737 MAX 9',
    'B3XM' => 'Boeing 737 MAX 10',
    'B744' => 'Boeing 747-400',
    'B748' => 'Boeing 747-8',
    'B752' => 'Boeing 757-200',
    'B753' => 'Boeing 757-300',
    'B762' => 'Boeing 767-200ER',
    'B763' => 'Boeing 767-300ER',
    'B764' => 'Boeing 767-400ER',
    'B772' => 'Boeing 777-200ER',
    'B77L' => 'Boeing 777-200LR',
    'B773' => 'Boeing 777-300',
    'B77W' => 'Boeing 777-300ER',
    'B788' => 'Boeing 787-8 Dreamliner',
    'B789' => 'Boeing 787-9 Dreamliner',
    'B78X' => 'Boeing 787-10 Dreamliner',
    'CRJ2' => 'Bombardier CRJ-200',
    'CRJ7' => 'Bombardier CRJ-700',
    'CRJ9' => 'Bombardier CRJ-900',
    'CRJX' => 'Bombardier CRJ-1000',
    'E170' => 'Embraer E170',
    'E175' => 'Embraer E175',
    'E190' => 'Embraer E190',
    'E195' => 'Embraer E195',
    'E290' => 'Embraer E190-E2',
    'E295' => 'Embraer E195-E2',
    'AT75' => 'ATR 72-500',
    'AT76' => 'ATR 72-600',
    'DH8D' => 'De Havilland Dash 8-400',
    'C25A' => 'Cessna Citation CJ2',
    'C25B' => 'Cessna Citation CJ3',
    'C25C' => 'Cessna Citation CJ4',
    'C510' => 'Cessna Citation Mustang',
    'C525' => 'Cessna CitationJet CJ1',
    'C550' => 'Cessna Citation II',
    'C560' => 'Cessna Citation V',
    'C56X' => 'Cessna Citation Excel',
    'C680' => 'Cessna Citation Sovereign',
    'C68A' => 'Cessna Citation Latitude',
    'C700' => 'Cessna Citation Longitude',
    'C750' => 'Cessna Citation X',
    'E50P' => 'Embraer Phenom 100',
    'E55P' => 'Embraer Phenom 300',
    'HDJT' => 'HondaJet HA-420',
    'PC24' => 'Pilatus PC-24',
    'PC12' => 'Pilatus PC-12',
    'TBM9' => 'Daher TBM 900',
    'GLF5' => 'Gulfstream G550',
    'GLF6' => 'Gulfstream G650',
    'GLEX' => 'Bombardier Global Express',
    'EC35' => 'Airbus H135',
    'EC45' => 'Airbus H145',
];

const WIDEBODY_TYPES = [
    'A332' => true, 'A333' => true, 'A338' => true, 'A339' => true, 'A342' => true, 'A343' => true,
    'A345' => true, 'A346' => true, 'A359' => true, 'A35K' => true, 'A388' => true, 'B744' => true,
    'B748' => true, 'B762' => true, 'B763' => true, 'B764' => true, 'B772' => true, 'B77L' => true,
    'B773' => true, 'B77W' => true, 'B778' => true, 'B779' => true, 'B788' => true, 'B789' => true,
    'B78X' => true, 'MD11' => true, 'DC10' => true, 'A306' => true, 'A310' => true, 'A3ST' => true,
];

const REGIONAL_TYPES = [
    'CRJ2' => true, 'CRJ7' => true, 'CRJ9' => true, 'CRJX' => true, 'E170' => true, 'E175' => true,
    'E190' => true, 'E195' => true, 'E290' => true, 'E295' => true, 'AT43' => true, 'AT45' => true,
    'AT72' => true, 'AT75' => true, 'AT76' => true, 'DH8A' => true, 'DH8B' => true, 'DH8C' => true,
    'DH8D' => true, 'SF34' => true, 'SB20' => true, 'SW4' => true, 'BE20' => true, 'BE30' => true,
    'BE9L' => true, 'B350' => true, 'E120' => true, 'F50' => true, 'CN35' => true, 'C295' => true,
    'C25A' => true, 'C25B' => true, 'C25C' => true, 'C510' => true, 'C525' => true, 'C550' => true,
    'C560' => true, 'C56X' => true, 'C680' => true, 'C68A' => true, 'C700' => true, 'C750' => true,
    'E50P' => true, 'E55P' => true, 'HDJT' => true, 'PC24' => true, 'GLEX' => true, 'GL5T' => true,
    'GL7T' => true, 'G150' => true, 'G280' => true, 'GLF4' => true, 'GLF5' => true, 'GLF6' => true,
    'GA5C' => true, 'GA6C' => true, 'F900' => true, 'F2TH' => true, 'FA50' => true, 'FA7X' => true,
    'FA8X' => true, 'CL30' => true, 'CL35' => true, 'CL60' => true, 'LJ31' => true, 'LJ35' => true,
    'LJ40' => true, 'LJ45' => true, 'LJ55' => true, 'LJ60' => true, 'LJ75' => true, 'BE40' => true,
    'PRM1' => true, 'HA4T' => true, 'EA50' => true, 'SF50' => true, 'BCS1' => true, 'BCS3' => true,
];

const LIGHT_TYPES = [
    'C150' => true, 'C152' => true, 'C172' => true, 'C182' => true, 'C206' => true, 'C208' => true,
    'C210' => true, 'P28A' => true, 'PA28' => true, 'PA32' => true, 'PA34' => true, 'PA46' => true,
    'DA20' => true, 'DA40' => true, 'DA42' => true, 'DA62' => true, 'SR20' => true, 'SR22' => true,
    'PC12' => true, 'TBM7' => true, 'TBM8' => true, 'TBM9' => true, 'M20P' => true, 'BE33' => true,
    'BE36' => true, 'BE58' => true,
];

const HELI_TYPES = [
    'EC35' => true, 'EC45' => true, 'EC55' => true, 'AS50' => true, 'AS55' => true, 'B407' => true,
    'B412' => true, 'B429' => true, 'AW39' => true, 'A139' => true, 'S76' => true, 'R44' => true,
    'H135' => true, 'H145' => true,
];

function infer_size_class(?string $typeCode, ?string $category): string
{
    $code = strtoupper(trim((string)$typeCode));
    if (isset(HELI_TYPES[$code]) || $category === 'A7') {
        return 'helicopter';
    }
    if ($category === 'C1' || $category === 'C2') {
        return 'ground-vehicle';
    }
    if (isset(WIDEBODY_TYPES[$code]) || $category === 'A5') {
        return 'widebody';
    }
    if (isset(REGIONAL_TYPES[$code]) || $category === 'A2') {
        return 'regional';
    }
    if (isset(LIGHT_TYPES[$code])) {
        return 'light';
    }
    if ($category === 'A1') {
        return 'regional';
    }
    return 'narrowbody';
}

function infer_airline(string $callsign): array
{
    $clean = strtoupper(trim($callsign));
    $prefix = substr($clean, 0, 3);
    if ($prefix !== '' && isset(AIRLINE_PREFIXES[$prefix])) {
        return AIRLINE_PREFIXES[$prefix];
    }
    return [
        'name' => $clean !== '' ? 'Operador Privado / Comercial' : 'Tráfico VFR/IFR',
        'color' => '#38BDF8',
    ];
}

function haversine_nm_and_bearing(float $lat1, float $lon1, float $lat2, float $lon2): array
{
    $toRad = M_PI / 180.0;
    $dLat = ($lat2 - $lat1) * $toRad;
    $dLon = ($lon2 - $lon1) * $toRad;
    $rLat1 = $lat1 * $toRad;
    $rLat2 = $lat2 * $toRad;

    $a = sin($dLat / 2.0) ** 2 + cos($rLat1) * cos($rLat2) * sin($dLon / 2.0) ** 2;
    $c = 2.0 * atan2(sqrt($a), sqrt(max(0.0, 1.0 - $a)));
    $distanceNm = round(3440.065 * $c, 1);

    $y = sin($dLon) * cos($rLat2);
    $x = cos($rLat1) * sin($rLat2) - sin($rLat1) * cos($rLat2) * cos($dLon);
    $bearingDeg = (int)round(fmod((atan2($y, $x) * 180.0 / M_PI) + 360.0, 360.0));

    return ['distanceNm' => $distanceNm, 'bearingDeg' => $bearingDeg];
}

function normalize_numeric_iata_code(string $iataCode): string
{
    $clean = strtoupper(trim($iataCode));
    if (preg_match('/^([A-Z0-9]{2})0*([1-9][0-9]{0,3})$/', $clean, $m) === 1) {
        return $m[1] . $m[2];
    }
    return $clean;
}

function infer_numeric_iata_fallback(string $callsign, ?string $overrideIata = null): ?string
{
    $clean = strtoupper(trim($callsign));
    if (preg_match('/^([A-Z]{3})0*([1-9][0-9]{0,3})$/', $clean, $m) === 1) {
        $prefix = null;
        if ($overrideIata !== null) {
            $cand = strtoupper(trim($overrideIata));
            if (preg_match('/^[A-Z0-9]{2}$/', $cand) === 1) {
                $prefix = $cand;
            }
        }
        if ($prefix === null) {
            $meta = AIRLINE_PREFIXES[$m[1]] ?? null;
            if ($meta && isset($meta['iata'])) {
                $prefix = $meta['iata'];
            }
        }
        if ($prefix !== null) {
            return $prefix . $m[2];
        }
    }
    return null;
}

function is_alphanumeric_atc_callsign(string $callsign): bool
{
    return preg_match('/^[A-Z]{3}\d+[A-Z]+$/', strtoupper(trim($callsign))) === 1;
}

function is_synthetic_alphanumeric_iata(string $iataCode, string $icaoCallsign): bool
{
    $cleanIata = strtoupper(trim($iataCode));
    return preg_match('/^[A-Z0-9]{2}\d+[A-Z]+$/', $cleanIata) === 1
        && is_alphanumeric_atc_callsign($icaoCallsign);
}

function angular_diff_deg(float $a, float $b): float
{
    $mod = fmod(fmod($a - $b, 360.0) + 540.0, 360.0) - 180.0;
    return abs($mod);
}

function is_route_plausible_for_aircraft(array $ac, array $orig, array $dest, ?array $activeAirport = null): bool
{
    $origIcao = strtoupper((string)($orig['icao'] ?? ''));
    $destIcao = strtoupper((string)($dest['icao'] ?? ''));
    $origIata = strtoupper((string)($orig['iata'] ?? ''));
    $destIata = strtoupper((string)($dest['iata'] ?? ''));

    if ($origIcao !== '' && $destIcao !== '' && $origIcao === $destIcao) {
        return false;
    }
    if ($origIata !== '' && $destIata !== '' && $origIata === $destIata) {
        return false;
    }

    $hasCoords = is_numeric($orig['lat'] ?? null)
        && is_numeric($orig['lon'] ?? null)
        && is_numeric($dest['lat'] ?? null)
        && is_numeric($dest['lon'] ?? null);

    $matchesActiveAirport = false;
    if ($activeAirport !== null) {
        $apIcao = strtoupper((string)($activeAirport['icao'] ?? ''));
        $apIata = strtoupper((string)($activeAirport['iata'] ?? ''));
        $matchesActiveAirport = ($origIcao !== '' && $origIcao === $apIcao)
            || ($destIcao !== '' && $destIcao === $apIcao)
            || ($origIata !== '' && $origIata === $apIata)
            || ($destIata !== '' && $destIata === $apIata);
    }

    $onGround = !empty($ac['onGround']);
    $altAgl = (float)($ac['altitudeAglFt'] ?? 0);
    $distNm = (float)($ac['distanceNm'] ?? 0);
    $gs = (float)($ac['groundSpeedKt'] ?? 0);
    $track = (float)($ac['trackDeg'] ?? 0);
    $vrate = (float)($ac['verticalRateFpm'] ?? 0);

    $isTerminalPhase = $onGround || ($altAgl <= 6500 && $distNm <= 20);
    if (!$hasCoords) {
        return $isTerminalPhase ? $matchesActiveAirport : false;
    }

    $acLat = (float)$ac['lat'];
    $acLon = (float)$ac['lon'];
    $oLat = (float)$orig['lat'];
    $oLon = (float)$orig['lon'];
    $dLat = (float)$dest['lat'];
    $dLon = (float)$dest['lon'];

    $dOrigGeo = haversine_nm_and_bearing($acLat, $acLon, $oLat, $oLon);
    $dDestGeo = haversine_nm_and_bearing($acLat, $acLon, $dLat, $dLon);
    $dOrig = (float)$dOrigGeo['distanceNm'];
    $dDest = (float)$dDestGeo['distanceNm'];
    $routeDist = (float)haversine_nm_and_bearing($oLat, $oLon, $dLat, $dLon)['distanceNm'];

    if ($isTerminalPhase) {
        if ($dOrig > 35 && $dDest > 35 && !$matchesActiveAirport) {
            return false;
        }
        if (!$onGround && $distNm >= 8 && $altAgl >= 2000 && $gs >= 130) {
            if ($dOrig <= 28 && $dDest > 70 && $vrate < -650) {
                if (angular_diff_deg($track, (float)$dOrigGeo['bearingDeg']) < 55) {
                    return false;
                }
            }
            if ($dDest <= 28 && $dOrig > 70 && $vrate > 850) {
                if (angular_diff_deg($track, (float)$dDestGeo['bearingDeg']) > 125) {
                    return false;
                }
            }
        }
        return true;
    }

    if ($dOrig <= 45 || $dDest <= 45) {
        return true;
    }

    if ($routeDist < 20) {
        return false;
    }
    $detourNm = $dOrig + $dDest - $routeDist;
    $maxDetourNm = max(115.0, $routeDist * 0.25);
    if ($detourNm > $maxDetourNm) {
        return false;
    }

    if ($gs >= 140 && $dOrig > 60 && $dDest > 60) {
        if (angular_diff_deg($track, (float)$dDestGeo['bearingDeg']) > 95) {
            return false;
        }
    }

    return true;
}

function resolve_airport_geo_by_icao(string $icao): ?array
{
    $clean = strtoupper(trim($icao));
    if (preg_match('/^[A-Z0-9]{3,4}$/', $clean) !== 1) {
        return null;
    }
    $presets = get_airport_presets();
    if (isset($presets[$clean]) && is_array($presets[$clean])) {
        $p = $presets[$clean];
        return [
            'iata' => $p['iata'] ?? null,
            'icao' => $p['icao'] ?? $clean,
            'name' => $p['name'] ?? null,
            'city' => null,
            'country' => null,
            'lat' => isset($p['lat']) ? (float)$p['lat'] : null,
            'lon' => isset($p['lon']) ? (float)$p['lon'] : null,
        ];
    }

    $cached = cache_get('apgeo:' . $clean, 86400);
    if (is_array($cached)) {
        return $cached;
    }

    $res = http_request(
        'https://hexdb.io/api/v1/airport/icao/' . rawurlencode($clean),
        2500,
        ['Accept: application/json']
    );
    if (!$res['ok']) {
        $miss = ['iata' => null, 'icao' => $clean, 'name' => null, 'city' => null, 'country' => null, 'lat' => null, 'lon' => null];
        cache_set('apgeo:' . $clean, $miss);
        return $miss;
    }
    $json = json_decode($res['body'], true);
    if (!is_array($json)) {
        return null;
    }
    $entry = [
        'iata' => !empty($json['iata']) ? strtoupper(trim((string)$json['iata'])) : null,
        'icao' => !empty($json['icao']) ? strtoupper(trim((string)$json['icao'])) : $clean,
        'name' => !empty($json['airport']) ? trim((string)$json['airport']) : null,
        'city' => !empty($json['region_name']) ? trim((string)$json['region_name']) : null,
        'country' => !empty($json['country_code']) ? trim((string)$json['country_code']) : null,
        'lat' => is_numeric($json['latitude'] ?? null) ? (float)$json['latitude'] : null,
        'lon' => is_numeric($json['longitude'] ?? null) ? (float)$json['longitude'] : null,
    ];
    cache_set('apgeo:' . $clean, $entry);
    return $entry;
}

function http_request(
    string $url,
    int $timeoutMs = 5000,
    array $headers = [],
    string $method = 'GET',
    ?string $body = null
): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 3,
        CURLOPT_TIMEOUT_MS => $timeoutMs,
        CURLOPT_CONNECTTIMEOUT_MS => min($timeoutMs, 3000),
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_USERAGENT => 'OpenRadar3D/1.0 (https://openradar3d.com; Open Source ADS-B Viewer)',
    ]);
    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        if ($body !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        }
    }

    $resp = curl_exec($ch);
    $errno = curl_errno($ch);
    $error = curl_error($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [
        'ok' => $errno === 0 && $status >= 200 && $status < 300 && is_string($resp),
        'status' => $status,
        'errno' => $errno,
        'error' => $error,
        'body' => is_string($resp) ? $resp : '',
    ];
}

function resolve_opensky_credentials(): array
{
    $cid = get_cfg('OPENSKY_CLIENT_ID');
    $csec = get_cfg('OPENSKY_CLIENT_SECRET');
    if ($cid !== '' && $csec !== '') {
        return ['mode' => 'oauth2', 'clientId' => $cid, 'clientSecret' => $csec];
    }

    $rawKey = get_cfg('OPENSKY_API_KEY');
    if ($rawKey !== '') {
        if ($rawKey[0] === '{') {
            $parsed = json_decode($rawKey, true);
            if (is_array($parsed)) {
                $pId = trim((string)($parsed['clientId'] ?? $parsed['client_id'] ?? ''));
                $pSec = trim((string)($parsed['clientSecret'] ?? $parsed['client_secret'] ?? ''));
                if ($pId !== '' && $pSec !== '') {
                    return ['mode' => 'oauth2', 'clientId' => $pId, 'clientSecret' => $pSec];
                }
            }
        }
        $colon = strpos($rawKey, ':');
        if ($colon !== false && $colon > 0 && strpos($rawKey, 'Bearer ') !== 0 && strpos($rawKey, '.') === false) {
            $pId = trim(substr($rawKey, 0, $colon));
            $pSec = trim(substr($rawKey, $colon + 1));
            if ($pId !== '' && $pSec !== '') {
                return ['mode' => 'oauth2', 'clientId' => $pId, 'clientSecret' => $pSec];
            }
        }
        return ['mode' => 'token', 'bearerToken' => $rawKey];
    }

    $user = get_cfg('OPENSKY_USERNAME');
    $pass = get_cfg('OPENSKY_PASSWORD');
    if ($user !== '' && $pass !== '') {
        return ['mode' => 'basic', 'username' => $user, 'password' => $pass];
    }

    return ['mode' => 'anonymous'];
}

function get_validated_opensky_bases(): array
{
    $defaults = [
        'apiBase' => 'https://opensky-network.org',
        'authBase' => 'https://auth.opensky-network.org',
    ];
    $proxy = get_cfg('OPENSKY_PROXY_URL');
    if ($proxy === '') {
        return $defaults;
    }
    $parts = @parse_url($proxy);
    if (!is_array($parts) || !isset($parts['scheme'], $parts['host'])) {
        return $defaults;
    }
    $scheme = strtolower($parts['scheme']);
    if ($scheme !== 'https' && $scheme !== 'http') {
        return $defaults;
    }
    $host = strtolower($parts['host']);
    if (
        $host === 'localhost' ||
        $host === '127.0.0.1' ||
        $host === '169.254.169.254' ||
        strpos($host, '10.') === 0 ||
        strpos($host, '192.168.') === 0 ||
        preg_match('/^172\.(1[6-9]|2\d|3[0-1])\./', $host) === 1
    ) {
        return $defaults;
    }
    $portPart = isset($parts['port']) ? ':' . (int)$parts['port'] : '';
    $origin = $scheme . '://' . $parts['host'] . $portPart;
    return ['apiBase' => $origin, 'authBase' => $origin];
}

function get_opensky_auth_header(bool $forceRefresh = false): ?string
{
    $creds = resolve_opensky_credentials();
    $bases = get_validated_opensky_bases();

    if ($creds['mode'] === 'oauth2') {
        if (!$forceRefresh) {
            $cached = cache_get('opensky_oauth_token', 1740);
            if ($cached && isset($cached['token'], $cached['expiresAt']) && (int)$cached['expiresAt'] > time()) {
                return 'Bearer ' . $cached['token'];
            }
        }
        $body = http_build_query([
            'grant_type' => 'client_credentials',
            'client_id' => $creds['clientId'],
            'client_secret' => $creds['clientSecret'],
        ]);
        $res = http_request(
            $bases['authBase'] . '/auth/realms/opensky-network/protocol/openid-connect/token',
            3200,
            ['Content-Type: application/x-www-form-urlencoded', 'Accept: application/json'],
            'POST',
            $body
        );
        if (!$res['ok']) {
            if ($res['errno'] === CURLE_OPERATION_TIMEDOUT) {
                throw new RuntimeException('OPENSKY_TIMEOUT');
            }
            throw new RuntimeException('OPENSKY_OAUTH_' . $res['status']);
        }
        $json = json_decode($res['body'], true);
        if (!is_array($json) || empty($json['access_token'])) {
            throw new RuntimeException('OPENSKY_OAUTH_NO_TOKEN');
        }
        $expiresIn = isset($json['expires_in']) && is_numeric($json['expires_in']) ? (int)$json['expires_in'] : 1800;
        cache_set('opensky_oauth_token', [
            'token' => (string)$json['access_token'],
            'expiresAt' => time() + max(60, $expiresIn - 60),
        ]);
        return 'Bearer ' . (string)$json['access_token'];
    }

    if ($creds['mode'] === 'token') {
        $tok = $creds['bearerToken'];
        return strpos($tok, 'Bearer ') === 0 ? $tok : 'Bearer ' . $tok;
    }

    if ($creds['mode'] === 'basic') {
        return 'Basic ' . base64_encode($creds['username'] . ':' . $creds['password']);
    }

    return null;
}

function fetch_from_adsb_v2(string $url, string $provider, array $airport): array
{
    $res = http_request($url, 5500, ['Accept: application/json']);
    if (!$res['ok']) {
        if ($res['errno'] === CURLE_OPERATION_TIMEDOUT) {
            throw new RuntimeException(strtoupper($provider) . '_TIMEOUT');
        }
        throw new RuntimeException(strtoupper($provider) . '_HTTP_' . $res['status']);
    }

    $data = json_decode($res['body'], true);
    if (!is_array($data)) {
        throw new RuntimeException(strtoupper($provider) . '_INVALID_PAYLOAD');
    }

    $rows = null;
    if (isset($data['aircraft']) && is_array($data['aircraft'])) {
        $rows = $data['aircraft'];
    } elseif (isset($data['ac']) && is_array($data['ac'])) {
        $rows = $data['ac'];
    }
    if ($rows === null) {
        throw new RuntimeException(strtoupper($provider) . '_INVALID_PAYLOAD');
    }

    $elevFt = (int)$airport['elevationFt'];
    $apLat = (float)$airport['lat'];
    $apLon = (float)$airport['lon'];

    $result = [];
    foreach ($rows as $row) {
        if (!is_array($row)) {
            continue;
        }
        $lat = $row['lat'] ?? null;
        $lon = $row['lon'] ?? null;
        if ((!is_int($lat) && !is_float($lat)) || (!is_int($lon) && !is_float($lon))) {
            continue;
        }

        $hex = strtoupper(trim((string)($row['hex'] ?? '')));
        $rawFlight = isset($row['flight']) && is_string($row['flight']) ? trim($row['flight']) : '';
        $rawReg = isset($row['r']) && is_string($row['r']) ? trim($row['r']) : '';
        $callsign = $rawFlight !== '' ? $rawFlight : ($rawReg !== '' ? $rawReg : ($hex !== '' ? $hex : 'N/A'));
        $airline = infer_airline($callsign);

        $rawAlt = $row['alt_baro'] ?? null;
        $gsRaw = isset($row['gs']) && is_numeric($row['gs']) ? (float)$row['gs'] : 0.0;
        $onGround = $rawAlt === 'ground'
            || (is_numeric($rawAlt) && (float)$rawAlt <= $elevFt + 55 && $gsRaw < 55);

        if ($rawAlt === 'ground') {
            $altFt = $elevFt;
        } elseif (is_numeric($rawAlt)) {
            $altFt = (int)round((float)$rawAlt);
        } elseif (isset($row['alt_geom']) && is_numeric($row['alt_geom'])) {
            $altFt = (int)round((float)$row['alt_geom']);
        } else {
            $altFt = $elevFt;
        }

        $agl = $onGround ? 0 : max(0, $altFt - $elevFt);
        $typeCode = !empty($row['t']) ? (string)$row['t'] : null;
        $category = !empty($row['category']) ? (string)$row['category'] : null;

        if (isset($row['true_heading']) && is_numeric($row['true_heading'])) {
            $heading = (float)$row['true_heading'];
        } elseif (isset($row['mag_heading']) && is_numeric($row['mag_heading'])) {
            $heading = (float)$row['mag_heading'];
        } elseif (isset($row['track']) && is_numeric($row['track'])) {
            $heading = (float)$row['track'];
        } else {
            $heading = 0.0;
        }

        $track = isset($row['track']) && is_numeric($row['track']) ? (float)$row['track'] : $heading;
        $geo = haversine_nm_and_bearing($apLat, $apLon, (float)$lat, (float)$lon);

        $vrate = 0;
        if (isset($row['baro_rate']) && is_numeric($row['baro_rate'])) {
            $vrate = (int)round((float)$row['baro_rate']);
        } elseif (isset($row['geom_rate']) && is_numeric($row['geom_rate'])) {
            $vrate = (int)round((float)$row['geom_rate']);
        }

        $result[] = [
            'id' => $hex !== '' ? $hex : $callsign,
            'hex' => $hex,
            'callsign' => $callsign,
            'flightNumber' => null,
            'registration' => !empty($row['r']) ? (string)$row['r'] : null,
            'aircraftType' => $typeCode,
            'sizeClass' => infer_size_class($typeCode, $category),
            'airlineName' => $airline['name'],
            'airlineColor' => $airline['color'],
            'origin' => null,
            'destination' => null,
            'lat' => (float)$lat,
            'lon' => (float)$lon,
            'altitudeFt' => $altFt,
            'altitudeAglFt' => $agl,
            'onGround' => $onGround,
            'groundSpeedKt' => (int)round($gsRaw),
            'iasKt' => isset($row['ias']) && is_numeric($row['ias']) ? (int)round((float)$row['ias']) : null,
            'tasKt' => isset($row['tas']) && is_numeric($row['tas']) ? (int)round((float)$row['tas']) : null,
            'mach' => isset($row['mach']) && is_numeric($row['mach']) ? round((float)$row['mach'], 2) : null,
            'headingDeg' => fmod(fmod($heading, 360.0) + 360.0, 360.0),
            'trackDeg' => fmod(fmod($track, 360.0) + 360.0, 360.0),
            'verticalRateFpm' => $vrate,
            'rollDeg' => isset($row['roll']) && is_numeric($row['roll']) ? round((float)$row['roll'], 1) : 0,
            'squawk' => !empty($row['squawk']) ? (string)$row['squawk'] : null,
            'oatC' => isset($row['oat']) && is_numeric($row['oat']) ? (int)round((float)$row['oat']) : null,
            'windDirDeg' => isset($row['wd']) && is_numeric($row['wd']) ? (int)round((float)$row['wd']) : null,
            'windSpeedKt' => isset($row['ws']) && is_numeric($row['ws']) ? (int)round((float)$row['ws']) : null,
            'navAltitudeFt' => isset($row['nav_altitude_mcp']) && is_numeric($row['nav_altitude_mcp'])
                ? (int)round((float)$row['nav_altitude_mcp'])
                : null,
            'distanceNm' => $geo['distanceNm'],
            'bearingDeg' => $geo['bearingDeg'],
            'seenSec' => isset($row['seen_pos']) && is_numeric($row['seen_pos']) ? round((float)$row['seen_pos'], 1) : 0,
            'provider' => $provider,
        ];
    }

    return $result;
}

function fetch_from_opensky(int $radiusNm, array $airport): array
{
    $apLat = (float)$airport['lat'];
    $apLon = (float)$airport['lon'];
    $elevFt = (int)$airport['elevationFt'];
    $degLat = $radiusNm / 60.0;
    $degLon = $radiusNm / (60.0 * cos($apLat * M_PI / 180.0));
    $lamin = number_format($apLat - $degLat, 4, '.', '');
    $lamax = number_format($apLat + $degLat, 4, '.', '');
    $lomin = number_format($apLon - $degLon, 4, '.', '');
    $lomax = number_format($apLon + $degLon, 4, '.', '');

    $bases = get_validated_opensky_bases();
    $url = "{$bases['apiBase']}/api/states/all?lamin={$lamin}&lomin={$lomin}&lamax={$lamax}&lomax={$lomax}";

    $authHeader = get_opensky_auth_header(false);
    $headers = ['Accept: application/json'];
    if ($authHeader !== null) {
        $headers[] = 'Authorization: ' . $authHeader;
    }

    $res = http_request($url, 3500, $headers);
    $creds = resolve_opensky_credentials();
    if ($res['status'] === 401 && $creds['mode'] === 'oauth2') {
        $authHeader = get_opensky_auth_header(true);
        if ($authHeader !== null) {
            $res = http_request($url, 3500, ['Accept: application/json', 'Authorization: ' . $authHeader]);
        }
    }

    if (!$res['ok']) {
        if ($res['errno'] === CURLE_OPERATION_TIMEDOUT) {
            throw new RuntimeException('OPENSKY_TIMEOUT');
        }
        throw new RuntimeException('OPENSKY_HTTP_' . $res['status']);
    }

    $data = json_decode($res['body'], true);
    $rows = is_array($data['states'] ?? null) ? $data['states'] : [];
    $result = [];

    foreach ($rows as $s) {
        if (!is_array($s)) {
            continue;
        }
        $lon = $s[5] ?? null;
        $lat = $s[6] ?? null;
        if ((!is_int($lat) && !is_float($lat)) || (!is_int($lon) && !is_float($lon))) {
            continue;
        }
        $hex = strtoupper(trim((string)($s[0] ?? '')));
        $callsign = trim((string)($s[1] ?? ($hex !== '' ? $hex : 'N/A')));
        if ($callsign === '') {
            $callsign = $hex !== '' ? $hex : 'N/A';
        }
        $airline = infer_airline($callsign);
        $onGround = (bool)($s[8] ?? false);
        $defaultMeters = $elevFt * 0.3048;
        $baroMeters = is_numeric($s[7] ?? null)
            ? (float)$s[7]
            : (is_numeric($s[13] ?? null) ? (float)$s[13] : $defaultMeters);
        $altFt = $onGround ? $elevFt : (int)round($baroMeters * 3.28084);
        $agl = $onGround ? 0 : max(0, $altFt - $elevFt);
        $velocityMs = is_numeric($s[9] ?? null) ? (float)$s[9] : 0.0;
        $heading = is_numeric($s[10] ?? null) ? (float)$s[10] : 0.0;
        $verticalMs = is_numeric($s[11] ?? null) ? (float)$s[11] : 0.0;
        $geo = haversine_nm_and_bearing($apLat, $apLon, (float)$lat, (float)$lon);

        $result[] = [
            'id' => $hex !== '' ? $hex : $callsign,
            'hex' => $hex,
            'callsign' => $callsign,
            'flightNumber' => null,
            'registration' => null,
            'aircraftType' => null,
            'sizeClass' => 'narrowbody',
            'airlineName' => $airline['name'],
            'airlineColor' => $airline['color'],
            'origin' => null,
            'destination' => null,
            'lat' => (float)$lat,
            'lon' => (float)$lon,
            'altitudeFt' => $altFt,
            'altitudeAglFt' => $agl,
            'onGround' => $onGround,
            'groundSpeedKt' => (int)round($velocityMs * 1.94384),
            'iasKt' => null,
            'tasKt' => null,
            'mach' => null,
            'headingDeg' => fmod(fmod($heading, 360.0) + 360.0, 360.0),
            'trackDeg' => fmod(fmod($heading, 360.0) + 360.0, 360.0),
            'verticalRateFpm' => (int)round($verticalMs * 196.85),
            'rollDeg' => 0,
            'squawk' => !empty($s[14]) ? (string)$s[14] : null,
            'oatC' => null,
            'windDirDeg' => null,
            'windSpeedKt' => null,
            'navAltitudeFt' => null,
            'distanceNm' => $geo['distanceNm'],
            'bearingDeg' => $geo['bearingDeg'],
            'seenSec' => 0,
            'provider' => 'opensky',
        ];
    }

    return $result;
}

function multi_fetch_json(array $requests): array
{
    if (empty($requests)) {
        return [];
    }
    $mh = curl_multi_init();
    $handles = [];
    foreach ($requests as $key => $url) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT_MS => 2200,
            CURLOPT_CONNECTTIMEOUT_MS => 1500,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
            CURLOPT_USERAGENT => 'OpenRadar3D/1.0 (https://openradar3d.com; Open Source ADS-B Viewer)',
        ]);
        curl_multi_add_handle($mh, $ch);
        $handles[$key] = $ch;
    }

    do {
        $status = curl_multi_exec($mh, $active);
        if ($active) {
            curl_multi_select($mh, 0.2);
        }
    } while ($active && $status === CURLM_OK);

    $results = [];
    foreach ($handles as $key => $ch) {
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $raw = curl_multi_getcontent($ch);
        $results[$key] = ($httpCode >= 200 && $httpCode < 300 && is_string($raw))
            ? json_decode($raw, true)
            : null;
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);
    return $results;
}

function enrich_open_flights_metadata(array &$flights, array $activeAirport): void
{
    $pendingHex = [];
    $pendingRoutes = [];

    foreach ($flights as &$f) {
        $cleanHex = strtoupper(trim((string)$f['hex']));
        $cleanCs = strtoupper(trim((string)$f['callsign']));

        if (strlen($cleanHex) === 6 && ($f['aircraftType'] === null || $f['registration'] === null)) {
            $cachedHex = cache_get('hex:' . $cleanHex, 7200);
            if ($cachedHex !== null) {
                if ($f['aircraftType'] === null && !empty($cachedHex['aircraftType'])) {
                    $f['aircraftType'] = (string)$cachedHex['aircraftType'];
                    $f['sizeClass'] = infer_size_class($f['aircraftType'], null);
                }
                if ($f['registration'] === null && !empty($cachedHex['registration'])) {
                    $f['registration'] = (string)$cachedHex['registration'];
                }
            } elseif (!isset($pendingHex[$cleanHex]) && count($pendingHex) < 6) {
                $pendingHex[$cleanHex] = 'https://hexdb.io/api/v1/aircraft/' . rawurlencode($cleanHex);
            }
        }

        if (strlen($cleanCs) >= 4 && preg_match('/^[A-Z]{3}[0-9A-Z]{1,5}$/', $cleanCs) === 1) {
            $cachedRoute = cache_get('route2:' . $cleanCs, 900);
            if ($cachedRoute === null && !isset($pendingRoutes[$cleanCs]) && count($pendingRoutes) < 5) {
                $pendingRoutes[$cleanCs] = 'https://api.adsbdb.com/v0/callsign/' . rawurlencode($cleanCs);
            }
        }
    }
    unset($f);

    $reqs = [];
    foreach ($pendingHex as $hex => $url) {
        $reqs['hex:' . $hex] = $url;
    }
    foreach ($pendingRoutes as $cs => $url) {
        $reqs['route:' . $cs] = $url;
    }

    if (!empty($reqs)) {
        $responses = multi_fetch_json($reqs);
        foreach ($pendingHex as $hex => $_url) {
            $json = $responses['hex:' . $hex] ?? null;
            if (is_array($json)) {
                $type = !empty($json['ICAOTypeCode']) ? strtoupper(trim((string)$json['ICAOTypeCode'])) : null;
                $reg = !empty($json['Registration']) ? strtoupper(trim((string)$json['Registration'])) : null;
                cache_set('hex:' . $hex, ['aircraftType' => $type, 'registration' => $reg]);
            } else {
                cache_set('hex:' . $hex, ['aircraftType' => null, 'registration' => null]);
            }
        }
        foreach ($pendingRoutes as $cs => $_url) {
            $json = $responses['route:' . $cs] ?? null;
            $fr = $json['response']['flightroute'] ?? null;
            if (is_array($fr)) {
                $airlineIata = !empty($fr['airline']['iata']) ? strtoupper(trim((string)$fr['airline']['iata'])) : null;
                $rawIata = !empty($fr['callsign_iata']) ? strtoupper(trim((string)$fr['callsign_iata'])) : null;
                $callsignIata = ($rawIata !== null && !is_synthetic_alphanumeric_iata($rawIata, $cs))
                    ? normalize_numeric_iata_code($rawIata)
                    : infer_numeric_iata_fallback($cs, $airlineIata);
                $origIata = !empty($fr['origin']['iata_code']) ? strtoupper(trim((string)$fr['origin']['iata_code'])) : null;
                $origIcao = !empty($fr['origin']['icao_code']) ? strtoupper(trim((string)$fr['origin']['icao_code'])) : null;
                $origLat = is_numeric($fr['origin']['latitude'] ?? null) ? (float)$fr['origin']['latitude'] : null;
                $origLon = is_numeric($fr['origin']['longitude'] ?? null) ? (float)$fr['origin']['longitude'] : null;
                $destIata = !empty($fr['destination']['iata_code']) ? strtoupper(trim((string)$fr['destination']['iata_code'])) : null;
                $destIcao = !empty($fr['destination']['icao_code']) ? strtoupper(trim((string)$fr['destination']['icao_code'])) : null;
                $destLat = is_numeric($fr['destination']['latitude'] ?? null) ? (float)$fr['destination']['latitude'] : null;
                $destLon = is_numeric($fr['destination']['longitude'] ?? null) ? (float)$fr['destination']['longitude'] : null;

                cache_set('route2:' . $cs, [
                    'callsignIata' => $callsignIata,
                    'airlineIata' => $airlineIata,
                    'originIata' => $origIata,
                    'originIcao' => $origIcao,
                    'originLat' => $origLat,
                    'originLon' => $origLon,
                    'destinationIata' => $destIata,
                    'destinationIcao' => $destIcao,
                    'destLat' => $destLat,
                    'destLon' => $destLon,
                ]);
            } else {
                cache_set('route2:' . $cs, [
                    'callsignIata' => null,
                    'airlineIata' => null,
                    'originIata' => null,
                    'originIcao' => null,
                    'originLat' => null,
                    'originLon' => null,
                    'destinationIata' => null,
                    'destinationIcao' => null,
                    'destLat' => null,
                    'destLon' => null,
                ]);
            }
        }
    }

    foreach ($flights as &$f) {
        $cleanHex = strtoupper(trim((string)$f['hex']));
        $cleanCs = strtoupper(trim((string)$f['callsign']));

        $hexMeta = strlen($cleanHex) === 6 ? cache_get('hex:' . $cleanHex, 7200) : null;
        if ($hexMeta !== null) {
            if ($f['aircraftType'] === null && !empty($hexMeta['aircraftType'])) {
                $f['aircraftType'] = (string)$hexMeta['aircraftType'];
                $f['sizeClass'] = infer_size_class($f['aircraftType'], null);
            }
            if ($f['registration'] === null && !empty($hexMeta['registration'])) {
                $f['registration'] = (string)$hexMeta['registration'];
            }
        }

        $routeMeta = strlen($cleanCs) >= 4 ? cache_get('route2:' . $cleanCs, 900) : null;
        if ($routeMeta !== null) {
            if ($f['flightNumber'] === null && !empty($routeMeta['callsignIata'])) {
                $f['flightNumber'] = (string)$routeMeta['callsignIata'];
            }
            $hasOrig = !empty($routeMeta['originIata']) || !empty($routeMeta['originIcao']);
            $hasDest = !empty($routeMeta['destinationIata']) || !empty($routeMeta['destinationIcao']);
            if ($hasOrig && $hasDest) {
                $plausible = is_route_plausible_for_aircraft(
                    $f,
                    [
                        'iata' => $routeMeta['originIata'] ?? null,
                        'icao' => $routeMeta['originIcao'] ?? null,
                        'lat' => $routeMeta['originLat'] ?? null,
                        'lon' => $routeMeta['originLon'] ?? null,
                    ],
                    [
                        'iata' => $routeMeta['destinationIata'] ?? null,
                        'icao' => $routeMeta['destinationIcao'] ?? null,
                        'lat' => $routeMeta['destLat'] ?? null,
                        'lon' => $routeMeta['destLon'] ?? null,
                    ],
                    $activeAirport
                );
                if ($plausible) {
                    if ($f['origin'] === null) {
                        $f['origin'] = $routeMeta['originIata'] ?? $routeMeta['originIcao'];
                    }
                    if ($f['destination'] === null) {
                        $f['destination'] = $routeMeta['destinationIata'] ?? $routeMeta['destinationIcao'];
                    }
                }
            }
        }

        if ($f['flightNumber'] === null) {
            $f['flightNumber'] = infer_numeric_iata_fallback($cleanCs, $routeMeta['airlineIata'] ?? null);
        }
    }
    unset($f);
}

function classify_provider_failure(string $provider, string $message): array
{
    if ($provider === 'opensky') {
        if (strpos($message, 'TIMEOUT') !== false) {
            return [
                'cooldownSec' => 45,
                'reason' => 'OpenSky Network no respondió a tiempo desde el servidor OVH.',
            ];
        }
        if (strpos($message, '401') !== false || strpos($message, '403') !== false) {
            return [
                'cooldownSec' => 25,
                'reason' => 'OpenSky Network rechazó la autenticación (401/403); revisa config.php.',
            ];
        }
        if (strpos($message, '429') !== false) {
            return [
                'cooldownSec' => 30,
                'reason' => 'OpenSky Network alcanzó el límite de créditos/peticiones (429).',
            ];
        }
        return ['cooldownSec' => 20, 'reason' => 'OpenSky Network no disponible temporalmente.'];
    }

    if (strpos($message, '429') !== false) {
        return ['cooldownSec' => 12, 'reason' => "{$provider} alcanzó temporalmente el límite de peticiones."];
    }
    if (strpos($message, '403') !== false) {
        return ['cooldownSec' => 45, 'reason' => "{$provider} restringió el acceso desde esta IP de servidor."];
    }
    return ['cooldownSec' => 10, 'reason' => "{$provider} temporalmente no disponible."];
}

function call_provider(string $provider, int $radiusNm, array $airport): array
{
    $lat = (float)$airport['lat'];
    $lon = (float)$airport['lon'];
    if ($provider === 'opensky') {
        return fetch_from_opensky($radiusNm, $airport);
    }
    if ($provider === 'adsb-lol') {
        return fetch_from_adsb_v2(
            'https://api.adsb.lol/v2/lat/' . $lat . '/lon/' . $lon . '/dist/' . $radiusNm,
            'adsb-lol',
            $airport
        );
    }
    if ($provider === 'adsb-fi') {
        return fetch_from_adsb_v2(
            'https://opendata.adsb.fi/api/v2/lat/' . $lat . '/lon/' . $lon . '/dist/' . $radiusNm,
            'adsb-fi',
            $airport
        );
    }
    if ($provider === 'airplanes-live') {
        return fetch_from_adsb_v2(
            'https://api.airplanes.live/v2/point/' . $lat . '/' . $lon . '/' . $radiusNm,
            'airplanes-live',
            $airport
        );
    }
    throw new RuntimeException('UNKNOWN_PROVIDER');
}

function fetch_with_open_fallback(array $order, int $radiusNm, string $requestedSource, array $airport): array
{
    $lastError = null;
    $primaryReason = null;

    foreach ($order as $provider) {
        $cooldown = get_cooldown($provider);
        if ($cooldown !== null) {
            if ($requestedSource === $provider && $primaryReason === null) {
                $primaryReason = $cooldown['reason'];
            }
            continue;
        }

        try {
            $flights = call_provider($provider, $radiusNm, $airport);
            clear_cooldown($provider);
            return [
                'flights' => $flights,
                'provider' => $provider,
                'primaryReason' => $primaryReason,
            ];
        } catch (Throwable $e) {
            $lastError = $e;
            $failure = classify_provider_failure($provider, $e->getMessage());
            set_cooldown($provider, $failure['cooldownSec'], $failure['reason']);
            if ($requestedSource === $provider && $primaryReason === null) {
                $primaryReason = $failure['reason'];
            }
        }
    }

    foreach (['adsb-fi', 'adsb-lol'] as $provider) {
        try {
            return [
                'flights' => call_provider($provider, $radiusNm, $airport),
                'provider' => $provider,
                'primaryReason' => $primaryReason,
            ];
        } catch (Throwable $e) {
            $lastError = $e;
        }
    }

    throw $lastError ?? new RuntimeException('ALL_OPEN_SOURCES_FAILED');
}

// Route resolution
$endpoint = '';
if (isset($_GET['endpoint']) && is_string($_GET['endpoint'])) {
    $endpoint = trim($_GET['endpoint'], '/');
} elseif (isset($_SERVER['REQUEST_URI'])) {
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (is_string($path) && preg_match('#/api/([a-z0-9-]+)$#i', $path, $m) === 1) {
        $endpoint = strtolower($m[1]);
    }
}

if ($endpoint === 'sources') {
    $creds = resolve_opensky_credentials();
    send_json(200, [
        'openskyConfigured' => $creds['mode'] !== 'anonymous',
        'openskyAuthMode' => $creds['mode'],
        'adsbLolAvailable' => true,
        'adsbFiAvailable' => true,
        'airplanesLiveAvailable' => true,
    ]);
}

if ($endpoint === 'weather') {
    $rawCode = isset($_GET['icao']) && is_string($_GET['icao'])
        ? $_GET['icao']
        : (isset($_GET['airport']) && is_string($_GET['airport']) ? $_GET['airport'] : null);
    $airport = resolve_airport_preset($rawCode);
    $icao = $airport['icao'];

    $cached = cache_get('weather:' . $icao, 180);
    if ($cached !== null) {
        send_json(200, $cached);
    }

    $metar = null;
    $res = http_request(
        'https://aviationweather.gov/api/data/metar?ids=' . rawurlencode($icao) . '&format=json',
        4500,
        ['Accept: application/json']
    );
    if ($res['ok']) {
        $rows = json_decode($res['body'], true);
        if (is_array($rows) && is_array($rows[0] ?? null)) {
            $metar = $rows[0];
        }
    }

    $om = null;
    $latStr = number_format((float)($airport['lat'] ?? 40.4936), 4, '.', '');
    $lonStr = number_format((float)($airport['lon'] ?? -3.5668), 4, '.', '');
    $omUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' . $latStr . '&longitude=' . $lonStr
        . '&current=temperature_2m,relative_humidity_2m,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,pressure_msl'
        . '&wind_speed_unit=kn&timezone=GMT';
    $omRes = http_request($omUrl, 4500, ['Accept: application/json']);
    if ($omRes['ok']) {
        $omData = json_decode($omRes['body'], true);
        if (is_array($omData) && is_array($omData['current'] ?? null)) {
            $om = $omData['current'];
        }
    }

    $rawMetar = ($metar !== null && !empty($metar['rawOb'])) ? (string)$metar['rawOb'] : null;
    $metarTemp = ($metar !== null && is_numeric($metar['temp'] ?? null)) ? (float)$metar['temp'] : null;
    $omTemp = ($om !== null && is_numeric($om['temperature_2m'] ?? null)) ? round((float)$om['temperature_2m'], 1) : null;
    $tempC = $metarTemp !== null ? $metarTemp : $omTemp;

    $metarWindDir = ($metar !== null && isset($metar['wdir']) && $metar['wdir'] !== null)
        ? (is_numeric($metar['wdir']) ? (int)$metar['wdir'] : (string)$metar['wdir'])
        : null;
    $omWindDir = ($om !== null && is_numeric($om['wind_direction_10m'] ?? null)) ? (int)round((float)$om['wind_direction_10m']) : null;
    $windDir = $metarWindDir !== null ? $metarWindDir : $omWindDir;

    $metarWindSpd = ($metar !== null && is_numeric($metar['wspd'] ?? null)) ? (int)$metar['wspd'] : null;
    $omWindSpd = ($om !== null && is_numeric($om['wind_speed_10m'] ?? null)) ? (int)round((float)$om['wind_speed_10m']) : null;
    $windSpeedKt = $metarWindSpd !== null ? $metarWindSpd : $omWindSpd;

    $metarVisSm = ($metar !== null && is_numeric($metar['visib'] ?? null)) ? (float)$metar['visib'] : null;
    $omVisKm = ($om !== null && is_numeric($om['visibility'] ?? null)) ? round(((float)$om['visibility']) / 1000.0, 1) : null;
    $visibilityKm = $metarVisSm !== null ? round($metarVisSm * 1.60934, 1) : $omVisKm;
    $visibilitySm = $metarVisSm !== null
        ? $metarVisSm
        : ($omVisKm !== null ? round($omVisKm / 1.60934, 1) : null);

    $metarQnh = ($metar !== null && is_numeric($metar['altim'] ?? null)) ? (float)$metar['altim'] : null;
    $omQnh = ($om !== null && is_numeric($om['pressure_msl'] ?? null)) ? round((float)$om['pressure_msl']) : null;
    $qnhHpa = $metarQnh !== null ? $metarQnh : $omQnh;

    $conditions = ($metar !== null && !empty($metar['wxString'])) ? (string)$metar['wxString'] : null;
    $wmoCode = ($om !== null && is_numeric($om['weather_code'] ?? null)) ? (int)round((float)$om['weather_code']) : null;

    $cloudCoverPct = null;
    if ($om !== null && is_numeric($om['cloud_cover'] ?? null)) {
        $cloudCoverPct = max(0, min(100, (int)round((float)$om['cloud_cover'])));
    } elseif ($rawMetar !== null) {
        if (preg_match('/\bOVC\d{3}\b/', $rawMetar) === 1) {
            $cloudCoverPct = 95;
        } elseif (preg_match('/\bBKN\d{3}\b/', $rawMetar) === 1) {
            $cloudCoverPct = 75;
        } elseif (preg_match('/\bSCT\d{3}\b/', $rawMetar) === 1) {
            $cloudCoverPct = 45;
        } elseif (preg_match('/\bFEW\d{3}\b/', $rawMetar) === 1) {
            $cloudCoverPct = 20;
        }
    }

    $precipitationMm = ($om !== null && is_numeric($om['precipitation'] ?? null)) ? round((float)$om['precipitation'], 1) : null;
    $humidityPct = ($om !== null && is_numeric($om['relative_humidity_2m'] ?? null)) ? (int)round((float)$om['relative_humidity_2m']) : null;
    $isDay = ($om !== null && is_numeric($om['is_day'] ?? null)) ? ((int)$om['is_day'] === 1) : null;

    // Classify conditionCode matching server.ts logic
    $wxUpper = strtoupper($conditions ?? '');
    $rawUpper = strtoupper($rawMetar ?? '');
    $conditionCode = 'clear';
    if (preg_match('/\b(?:[+-]|VC)?TS/', $wxUpper) === 1 || preg_match('/\b(?:[+-]|VC)?TS/', $rawUpper) === 1) {
        $conditionCode = 'storm';
    } elseif (preg_match('/\b(?:[+-]|VC)?(?:SH|BL|DR)?(?:SN|SG|GS|GR|PL)\b/', $wxUpper) === 1) {
        $conditionCode = 'snow';
    } elseif (preg_match('/\+(?:SH)?RA\b/', $wxUpper) === 1 || (preg_match('/\b(?:SH)?RA\b/', $wxUpper) === 1 && ($precipitationMm ?? 0) >= 6)) {
        $conditionCode = 'heavy-rain';
    } elseif (preg_match('/(?:SH)?RA\b/', $wxUpper) === 1) {
        $conditionCode = 'rain';
    } elseif (preg_match('/DZ\b/', $wxUpper) === 1) {
        $conditionCode = 'drizzle';
    } elseif (preg_match('/\b(?:FG|FZFG|MIFG|BCFG|PRFG|BR|HZ)\b/', $wxUpper) === 1 || ($visibilityKm !== null && $visibilityKm < 2.2)) {
        $conditionCode = 'fog';
    } elseif ($wmoCode !== null) {
        if ($wmoCode >= 95) {
            $conditionCode = 'storm';
        } elseif (($wmoCode >= 71 && $wmoCode <= 77) || $wmoCode === 85 || $wmoCode === 86) {
            $conditionCode = 'snow';
        } elseif ($wmoCode === 65 || $wmoCode === 82) {
            $conditionCode = 'heavy-rain';
        } elseif (($wmoCode >= 61 && $wmoCode <= 67) || $wmoCode === 80 || $wmoCode === 81) {
            $conditionCode = 'rain';
        } elseif ($wmoCode >= 51 && $wmoCode <= 57) {
            $conditionCode = 'drizzle';
        } elseif ($wmoCode === 45 || $wmoCode === 48) {
            $conditionCode = 'fog';
        } elseif ($wmoCode === 3) {
            $conditionCode = 'cloudy';
        } elseif ($wmoCode === 1 || $wmoCode === 2) {
            $conditionCode = 'partly-cloudy';
        } else {
            $conditionCode = 'clear';
        }
    } elseif ($precipitationMm !== null && $precipitationMm >= 5) {
        $conditionCode = 'heavy-rain';
    } elseif ($precipitationMm !== null && $precipitationMm >= 0.8) {
        $conditionCode = 'rain';
    } elseif ($precipitationMm !== null && $precipitationMm > 0.05) {
        $conditionCode = 'drizzle';
    } elseif ($visibilityKm !== null && $visibilityKm < 3.0) {
        $conditionCode = 'fog';
    } elseif (preg_match('/\b(?:OVC|BKN)\d{3}\b/', $rawUpper) === 1) {
        $conditionCode = 'cloudy';
    } elseif (preg_match('/\b(?:SCT|FEW)\d{3}\b/', $rawUpper) === 1) {
        $conditionCode = 'partly-cloudy';
    } elseif ($cloudCoverPct !== null) {
        if ($cloudCoverPct >= 75) {
            $conditionCode = 'cloudy';
        } elseif ($cloudCoverPct >= 28) {
            $conditionCode = 'partly-cloudy';
        }
    }

    $weatherSource = ($metar !== null && $om !== null)
        ? 'NOAA METAR + Open-Meteo'
        : ($metar !== null ? 'NOAA METAR' : ($om !== null ? 'Open-Meteo' : null));
    $observedAt = ($metar !== null && !empty($metar['reportTime']))
        ? (string)$metar['reportTime']
        : (($om !== null && !empty($om['time'])) ? (string)$om['time'] : null);

    $payload = [
        'icao' => $icao,
        'rawMetar' => $rawMetar,
        'tempC' => $tempC,
        'windDir' => $windDir,
        'windSpeedKt' => $windSpeedKt,
        'visibilitySm' => $visibilitySm,
        'visibilityKm' => $visibilityKm,
        'qnhHpa' => $qnhHpa,
        'conditions' => $conditions,
        'conditionCode' => $conditionCode,
        'cloudCoverPct' => $cloudCoverPct,
        'precipitationMm' => $precipitationMm,
        'humidityPct' => $humidityPct,
        'isDay' => $isDay,
        'wmoCode' => $wmoCode,
        'weatherSource' => $weatherSource,
        'observedAt' => $observedAt,
    ];

    if ($metar !== null || $om !== null) {
        cache_set('weather:' . $icao, $payload);
    }
    send_json(200, $payload);
}

if ($endpoint === 'flight-details') {
    $rawCallsign = strtoupper(trim((string)($_GET['callsign'] ?? '')));
    $rawHex = strtoupper(trim((string)($_GET['hex'] ?? '')));
    $rawType = strtoupper(trim((string)($_GET['type'] ?? '')));
    $rawAirport = isset($_GET['airport']) && is_string($_GET['airport']) ? strtoupper(trim($_GET['airport'])) : '';

    if (
        preg_match('/^[A-Z0-9]{0,12}$/', $rawCallsign) !== 1 ||
        preg_match('/^[A-F0-9]{0,8}$/', $rawHex) !== 1 ||
        preg_match('/^[A-Z0-9]{0,6}$/', $rawType) !== 1 ||
        preg_match('/^[A-Z0-9]{0,6}$/', $rawAirport) !== 1
    ) {
        send_json(400, ['error' => 'Parámetros de vuelo inválidos.']);
    }

    $activeAirport = $rawAirport !== '' ? resolve_airport_preset($rawAirport) : null;
    $latVal = isset($_GET['lat']) && is_numeric($_GET['lat']) ? (float)$_GET['lat'] : null;
    $lonVal = isset($_GET['lon']) && is_numeric($_GET['lon']) ? (float)$_GET['lon'] : null;
    $validationCtx = null;
    $posBucket = 'none';

    if ($latVal !== null && $lonVal !== null && $latVal >= -90 && $latVal <= 90 && $lonVal >= -180 && $lonVal <= 180) {
        $onGroundRaw = strtolower(trim((string)($_GET['onGround'] ?? '')));
        $onGround = ($onGroundRaw === '1' || $onGroundRaw === 'true');
        $altAgl = isset($_GET['altAgl']) && is_numeric($_GET['altAgl']) ? (float)$_GET['altAgl'] : 0.0;
        $track = isset($_GET['track']) && is_numeric($_GET['track']) ? (float)$_GET['track'] : 0.0;
        $gs = isset($_GET['gs']) && is_numeric($_GET['gs']) ? (float)$_GET['gs'] : 0.0;
        $vrate = isset($_GET['vrate']) && is_numeric($_GET['vrate']) ? (float)$_GET['vrate'] : 0.0;
        $distNm = $activeAirport !== null
            ? (float)haversine_nm_and_bearing((float)$activeAirport['lat'], (float)$activeAirport['lon'], $latVal, $lonVal)['distanceNm']
            : 0.0;

        $validationCtx = [
            'lat' => $latVal,
            'lon' => $lonVal,
            'onGround' => $onGround,
            'altitudeAglFt' => $altAgl,
            'groundSpeedKt' => $gs,
            'trackDeg' => $track,
            'verticalRateFpm' => $vrate,
            'distanceNm' => $distNm,
        ];

        $apKey = $activeAirport !== null ? (string)$activeAirport['icao'] : 'NOAP';
        $latBin = (int)round($latVal * 4);
        $lonBin = (int)round($lonVal * 4);
        $trkBin = (int)round($track / 45);
        $posBucket = $apKey . ':' . ($onGround ? 'G' : 'A') . ':' . $latBin . ':' . $lonBin . ':' . $trkBin;
    }

    $cacheKey = "details2:{$rawCallsign}:{$rawHex}:{$rawType}:{$posBucket}";
    $cached = cache_get($cacheKey, 300);
    if ($cached !== null) {
        send_json(200, $cached);
    }

    $cleanCallsign = preg_replace('/[^A-Z0-9]/', '', $rawCallsign);
    $cleanHex = preg_replace('/[^A-F0-9]/', '', $rawHex);
    $cachedRoute = $cleanCallsign !== '' ? cache_get('route2:' . $cleanCallsign, 900) : null;
    $cachedHex = strlen($cleanHex) === 6 ? cache_get('hex:' . $cleanHex, 7200) : null;

    $airlineFallback = infer_airline($cleanCallsign);
    $alphanumericAtc = is_alphanumeric_atc_callsign($cleanCallsign);
    $callsignIata = ($cachedRoute['callsignIata'] ?? null)
        ?: infer_numeric_iata_fallback($cleanCallsign, $cachedRoute['airlineIata'] ?? null);
    $airlineName = $airlineFallback['name'];
    $airlineCountry = null;
    $manufacturer = null;
    $aircraftTypeCode = $rawType !== '' ? $rawType : ($cachedHex['aircraftType'] ?? null);
    $aircraftModel = $aircraftTypeCode !== null
        ? (ICAO_AIRCRAFT_MODELS[$aircraftTypeCode] ?? $aircraftTypeCode)
        : null;
    $registration = $cachedHex['registration'] ?? null;
    $registeredOwner = null;
    $origin = null;
    $destination = null;
    $routeRejectedAsStale = false;
    $detailSource = 'ADS-B abierto + Catálogo OACI';

    $reqs = [];
    if (strlen($cleanCallsign) >= 3) {
        $reqs['adsbdb'] = 'https://api.adsbdb.com/v0/callsign/' . rawurlencode($cleanCallsign);
    }
    if (strlen($cleanHex) === 6) {
        $reqs['hexdb'] = 'https://hexdb.io/api/v1/aircraft/' . rawurlencode($cleanHex);
    }
    $responses = multi_fetch_json($reqs);

    if (isset($responses['adsbdb']) && is_array($responses['adsbdb'])) {
        $fr = $responses['adsbdb']['response']['flightroute'] ?? null;
        if (is_array($fr)) {
            $apiAirlineIata = !empty($fr['airline']['iata']) ? strtoupper(trim((string)$fr['airline']['iata'])) : null;
            if (
                $callsignIata === null &&
                !empty($fr['callsign_iata']) &&
                !is_synthetic_alphanumeric_iata((string)$fr['callsign_iata'], $cleanCallsign)
            ) {
                $callsignIata = normalize_numeric_iata_code((string)$fr['callsign_iata']);
            } elseif ($callsignIata === null && $apiAirlineIata !== null) {
                $callsignIata = infer_numeric_iata_fallback($cleanCallsign, $apiAirlineIata);
            }
            if (!empty($fr['airline']['name'])) {
                $airlineName = (string)$fr['airline']['name'];
            }
            if (!empty($fr['airline']['country'])) {
                $airlineCountry = (string)$fr['airline']['country'];
            }

            $candOrig = null;
            if (is_array($fr['origin'] ?? null)) {
                $o = $fr['origin'];
                $candOrig = [
                    'iata' => !empty($o['iata_code']) ? strtoupper(trim((string)$o['iata_code'])) : null,
                    'icao' => !empty($o['icao_code']) ? strtoupper(trim((string)$o['icao_code'])) : null,
                    'name' => !empty($o['name']) ? (string)$o['name'] : null,
                    'city' => !empty($o['municipality']) ? (string)$o['municipality'] : null,
                    'country' => !empty($o['country_name']) ? (string)$o['country_name'] : null,
                    'lat' => is_numeric($o['latitude'] ?? null) ? (float)$o['latitude'] : null,
                    'lon' => is_numeric($o['longitude'] ?? null) ? (float)$o['longitude'] : null,
                ];
            }
            $candDest = null;
            if (is_array($fr['destination'] ?? null)) {
                $d = $fr['destination'];
                $candDest = [
                    'iata' => !empty($d['iata_code']) ? strtoupper(trim((string)$d['iata_code'])) : null,
                    'icao' => !empty($d['icao_code']) ? strtoupper(trim((string)$d['icao_code'])) : null,
                    'name' => !empty($d['name']) ? (string)$d['name'] : null,
                    'city' => !empty($d['municipality']) ? (string)$d['municipality'] : null,
                    'country' => !empty($d['country_name']) ? (string)$d['country_name'] : null,
                    'lat' => is_numeric($d['latitude'] ?? null) ? (float)$d['latitude'] : null,
                    'lon' => is_numeric($d['longitude'] ?? null) ? (float)$d['longitude'] : null,
                ];
            }

            if ($candOrig !== null && $candDest !== null) {
                $plausible = $validationCtx === null || is_route_plausible_for_aircraft(
                    $validationCtx,
                    [
                        'iata' => $candOrig['iata'],
                        'icao' => $candOrig['icao'],
                        'lat' => $candOrig['lat'],
                        'lon' => $candOrig['lon'],
                    ],
                    [
                        'iata' => $candDest['iata'],
                        'icao' => $candDest['icao'],
                        'lat' => $candDest['lat'],
                        'lon' => $candDest['lon'],
                    ],
                    $activeAirport
                );
                if ($plausible) {
                    $origin = [
                        'iata' => $candOrig['iata'],
                        'icao' => $candOrig['icao'],
                        'name' => $candOrig['name'],
                        'city' => $candOrig['city'],
                        'country' => $candOrig['country'],
                    ];
                    $destination = [
                        'iata' => $candDest['iata'],
                        'icao' => $candDest['icao'],
                        'name' => $candDest['name'],
                        'city' => $candDest['city'],
                        'country' => $candDest['country'],
                    ];
                } else {
                    $routeRejectedAsStale = true;
                }
            }
            $detailSource = 'ADSBdb + HexDB';
        }
    }

    if (isset($responses['hexdb']) && is_array($responses['hexdb'])) {
        $h = $responses['hexdb'];
        if (!empty($h['Manufacturer'])) {
            $manufacturer = (string)$h['Manufacturer'];
        }
        if (!empty($h['Type'])) {
            $aircraftModel = (string)$h['Type'];
        }
        if (!empty($h['ICAOTypeCode']) && $aircraftTypeCode === null) {
            $aircraftTypeCode = (string)$h['ICAOTypeCode'];
        }
        if (!empty($h['Registration']) && $registration === null) {
            $registration = (string)$h['Registration'];
        }
        if (!empty($h['RegisteredOwners'])) {
            $registeredOwner = (string)$h['RegisteredOwners'];
        }
    }

    if ($origin === null && $destination === null && strlen($cleanCallsign) >= 3) {
        $fallbackRes = http_request(
            'https://hexdb.io/api/v1/route/icao/' . rawurlencode($cleanCallsign),
            3000,
            ['Accept: application/json']
        );
        if ($fallbackRes['ok']) {
            $rJson = json_decode($fallbackRes['body'], true);
            if (!empty($rJson['route']) && strpos((string)$rJson['route'], '-') !== false) {
                $parts = array_values(array_filter(array_map(
                    static fn (string $p): string => strtoupper(trim($p)),
                    explode('-', (string)$rJson['route'])
                )));
                if (count($parts) >= 2) {
                    $origCode = $parts[0];
                    $destCode = $parts[count($parts) - 1];
                    $origGeo = resolve_airport_geo_by_icao($origCode);
                    $destGeo = resolve_airport_geo_by_icao($destCode);
                    $plausible = $validationCtx === null || is_route_plausible_for_aircraft(
                        $validationCtx,
                        [
                            'iata' => $origGeo['iata'] ?? null,
                            'icao' => $origGeo['icao'] ?? $origCode,
                            'lat' => $origGeo['lat'] ?? null,
                            'lon' => $origGeo['lon'] ?? null,
                        ],
                        [
                            'iata' => $destGeo['iata'] ?? null,
                            'icao' => $destGeo['icao'] ?? $destCode,
                            'lat' => $destGeo['lat'] ?? null,
                            'lon' => $destGeo['lon'] ?? null,
                        ],
                        $activeAirport
                    );
                    if ($plausible) {
                        $origin = [
                            'iata' => $origGeo['iata'] ?? null,
                            'icao' => $origGeo['icao'] ?? $origCode,
                            'name' => $origGeo['name'] ?? null,
                            'city' => $origGeo['city'] ?? null,
                            'country' => $origGeo['country'] ?? null,
                        ];
                        $destination = [
                            'iata' => $destGeo['iata'] ?? null,
                            'icao' => $destGeo['icao'] ?? $destCode,
                            'name' => $destGeo['name'] ?? null,
                            'city' => $destGeo['city'] ?? null,
                            'country' => $destGeo['country'] ?? null,
                        ];
                        $routeRejectedAsStale = false;
                    } else {
                        $routeRejectedAsStale = true;
                    }
                }
            }
        }
    }

    $routeStatus = ($origin !== null && $destination !== null)
        ? 'verified'
        : ($routeRejectedAsStale ? 'rejected-stale' : 'unavailable');

    $payload = [
        'callsign' => $cleanCallsign,
        'callsignIata' => $callsignIata,
        'isAlphanumericAtc' => ($alphanumericAtc && $callsignIata === null),
        'hex' => $cleanHex,
        'airlineName' => $airlineName,
        'airlineCountry' => $airlineCountry,
        'manufacturer' => $manufacturer,
        'aircraftModel' => $aircraftModel,
        'aircraftTypeCode' => $aircraftTypeCode,
        'registration' => $registration,
        'registeredOwner' => $registeredOwner,
        'origin' => $origin,
        'destination' => $destination,
        'routeStatus' => $routeStatus,
        'detailSource' => $detailSource,
    ];
    cache_set($cacheKey, $payload);
    send_json(200, $payload);
}

if ($endpoint === 'flights') {
    $rawAirport = isset($_GET['airport']) && is_string($_GET['airport']) ? $_GET['airport'] : null;
    $airport = resolve_airport_preset($rawAirport);

    $validSources = ['auto', 'adsb-lol', 'opensky', 'adsb-fi', 'airplanes-live'];
    $rawSource = isset($_GET['source']) && is_string($_GET['source']) ? $_GET['source'] : 'auto';
    $source = in_array($rawSource, $validSources, true) ? $rawSource : 'auto';

    $rawRadius = isset($_GET['radius']) && is_numeric($_GET['radius']) ? (int)round((float)$_GET['radius']) : 28;
    $radiusNm = min(60, max(5, $rawRadius));

    $cacheKey = "flights:{$airport['icao']}:{$source}:{$radiusNm}";
    $cached = cache_get($cacheKey, 3);
    if ($cached !== null) {
        send_json(200, $cached);
    }

    $creds = resolve_opensky_credentials();
    $openSkyConfigured = $creds['mode'] !== 'anonymous';

    $orderBySource = [
        'auto' => $openSkyConfigured
            ? ['opensky', 'adsb-lol', 'adsb-fi', 'airplanes-live']
            : ['adsb-lol', 'adsb-fi', 'airplanes-live', 'opensky'],
        'opensky' => ['opensky', 'adsb-lol', 'adsb-fi', 'airplanes-live'],
        'adsb-lol' => ['adsb-lol', 'adsb-fi', 'airplanes-live', 'opensky'],
        'adsb-fi' => ['adsb-fi', 'adsb-lol', 'airplanes-live', 'opensky'],
        'airplanes-live' => ['airplanes-live', 'adsb-lol', 'adsb-fi', 'opensky'],
    ];

    try {
        $result = fetch_with_open_fallback($orderBySource[$source], $radiusNm, $source, $airport);
        $flights = $result['flights'];
        $activeProvider = $result['provider'];
        $fallbackNotice = null;

        if ($source !== 'auto' && $activeProvider !== $source) {
            $providerNames = [
                'adsb-lol' => 'adsb.lol (ODbL 1.0)',
                'opensky' => 'OpenSky Network',
                'adsb-fi' => 'adsb.fi Open Data',
                'airplanes-live' => 'airplanes.live',
            ];
            $fallbackNotice = $result['primaryReason']
                ? $result['primaryReason'] . ' Mostrando ' . $providerNames[$activeProvider] . '.'
                : 'Fuente solicitada no disponible; mostrando datos de ' . $providerNames[$activeProvider] . '.';
        }
    } catch (Throwable $e) {
        send_json(502, [
            'error' => 'No se pudo obtener la telemetría de tráfico aéreo en este momento.',
        ]);
    }

    enrich_open_flights_metadata($flights, $airport);
    usort($flights, static fn (array $a, array $b): int => $a['distanceNm'] <=> $b['distanceNm']);

    $payload = [
        'flights' => $flights,
        'activeProvider' => $activeProvider,
        'requestedSource' => $source,
        'fallbackNotice' => $fallbackNotice,
        'timestamp' => gmdate('c'),
        'airport' => [
            'icao' => $airport['icao'],
            'iata' => $airport['iata'],
            'name' => $airport['name'],
            'lat' => $airport['lat'],
            'lon' => $airport['lon'],
            'elevationFt' => $airport['elevationFt'],
        ],
    ];

    cache_set($cacheKey, $payload);
    send_json(200, $payload);
}

if ($endpoint === 'bug-report') {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        send_json(405, ['ok' => false, 'delivered' => false, 'recipient' => 'info@openradar3d.com', 'message' => 'Método no permitido.']);
    }

    $cfgRecipient = get_cfg('BUG_REPORT_EMAIL');
    $recipient = ($cfgRecipient !== '' && filter_var($cfgRecipient, FILTER_VALIDATE_EMAIL))
        ? $cfgRecipient
        : 'info@openradar3d.com';

    $rawBody = @file_get_contents('php://input');
    if (!is_string($rawBody) || strlen($rawBody) > 32768) {
        send_json(400, ['ok' => false, 'delivered' => false, 'recipient' => $recipient, 'message' => 'Solicitud inválida o demasiado grande.']);
    }

    $body = json_decode($rawBody, true);
    if (!is_array($body)) {
        send_json(400, ['ok' => false, 'delivered' => false, 'recipient' => $recipient, 'message' => 'Formato JSON inválido.']);
    }

    // Honeypot anti-spam field
    $honeypot = isset($body['website']) && is_string($body['website']) ? trim($body['website']) : '';
    if ($honeypot !== '') {
        send_json(200, ['ok' => true, 'delivered' => true, 'recipient' => $recipient, 'message' => 'Reporte recibido.']);
    }

    // Per-IP rate limit: max 5 reports per 10 minutes
    $clientIp = substr((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 64);
    $rlKey = 'bug_rl:' . sha1($clientIp);
    $now = time();
    $rlData = cache_get($rlKey, 600);
    $timestamps = [];
    if (is_array($rlData) && is_array($rlData['ts'] ?? null)) {
        foreach ($rlData['ts'] as $ts) {
            if (is_int($ts) && ($now - $ts) < 600) {
                $timestamps[] = $ts;
            }
        }
    }
    if (count($timestamps) >= 5) {
        send_json(429, [
            'ok' => false,
            'delivered' => false,
            'recipient' => $recipient,
            'message' => 'Has enviado demasiados reportes seguidos. Espera unos minutos o escribe directamente por correo.',
        ]);
    }

    $stripHeader = static function (string $val, int $maxLen): string {
        $cleaned = preg_replace('/[\r\n\x00-\x1F\x7F]+/', ' ', $val) ?? '';
        $cleaned = trim($cleaned);
        if (function_exists('mb_substr')) {
            return mb_substr($cleaned, 0, $maxLen, 'UTF-8');
        }
        return substr($cleaned, 0, $maxLen);
    };

    $category = $stripHeader(is_string($body['category'] ?? null) ? $body['category'] : 'Incidencia técnica', 80);
    if ($category === '') {
        $category = 'Incidencia técnica';
    }
    $summary = $stripHeader(is_string($body['summary'] ?? null) ? $body['summary'] : '', 140);
    $descriptionRaw = is_string($body['description'] ?? null) ? str_replace("\0", '', $body['description']) : '';
    $description = trim(function_exists('mb_substr') ? mb_substr($descriptionRaw, 0, 3000, 'UTF-8') : substr($descriptionRaw, 0, 3000));
    $replyEmail = $stripHeader(is_string($body['replyEmail'] ?? null) ? $body['replyEmail'] : '', 160);
    $contextRaw = is_string($body['context'] ?? null) ? str_replace("\0", '', $body['context']) : '';
    $context = trim(function_exists('mb_substr') ? mb_substr($contextRaw, 0, 1200, 'UTF-8') : substr($contextRaw, 0, 1200));
    $sourceForm = (($body['sourceForm'] ?? '') === 'contact-page') ? 'Contacto' : 'Botón Reportar Bug';

    $summaryLen = function_exists('mb_strlen') ? mb_strlen($summary, 'UTF-8') : strlen($summary);
    $descLen = function_exists('mb_strlen') ? mb_strlen($description, 'UTF-8') : strlen($description);

    if ($summaryLen < 3) {
        send_json(400, ['ok' => false, 'delivered' => false, 'recipient' => $recipient, 'message' => 'Indica un resumen breve de al menos 3 caracteres.']);
    }
    if ($descLen < 10) {
        send_json(400, ['ok' => false, 'delivered' => false, 'recipient' => $recipient, 'message' => 'Describe el error o consulta con al menos 10 caracteres.']);
    }
    if ($replyEmail !== '' && !filter_var($replyEmail, FILTER_VALIDATE_EMAIL)) {
        send_json(400, ['ok' => false, 'delivered' => false, 'recipient' => $recipient, 'message' => 'El correo electrónico de respuesta no tiene un formato válido.']);
    }

    $timestamps[] = $now;
    cache_set($rlKey, ['ts' => $timestamps]);

    $cfgFrom = get_cfg('BUG_REPORT_FROM_EMAIL');
    $fromEmail = ($cfgFrom !== '' && filter_var($cfgFrom, FILTER_VALIDATE_EMAIL))
        ? $cfgFrom
        : 'no-reply@openradar3d.com';

    $plainSubject = "[OpenRadar3D · {$category}] {$summary}";
    $encodedSubject = '=?UTF-8?B?' . base64_encode($plainSubject) . '?=';

    $lines = [
        "Origen: {$sourceForm}",
        "Categoría: {$category}",
        "Resumen: {$summary}",
        'Correo de respuesta: ' . ($replyEmail !== '' ? $replyEmail : 'No indicado'),
        'Fecha UTC: ' . gmdate('c'),
        '',
        'Descripción:',
        $description,
    ];
    if ($context !== '') {
        $lines[] = '';
        $lines[] = 'Contexto técnico:';
        $lines[] = $context;
    }
    $mailBody = implode("\n", $lines);

    $headers = [
        'From: OpenRadar3D <' . $fromEmail . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
    ];
    if ($replyEmail !== '') {
        $headers[] = 'Reply-To: ' . $replyEmail;
    }

    $sent = @mail($recipient, $encodedSubject, $mailBody, implode("\r\n", $headers));
    if ($sent) {
        send_json(200, [
            'ok' => true,
            'delivered' => true,
            'recipient' => $recipient,
            'message' => "Reporte enviado correctamente a {$recipient}.",
        ]);
    }

    send_json(200, [
        'ok' => true,
        'delivered' => false,
        'recipient' => $recipient,
        'message' => "No se pudo enviar automáticamente desde el servidor; haz clic en «Abrir en mi correo» para enviarlo a {$recipient}.",
    ]);
}

send_json(404, ['error' => 'Endpoint API no encontrado.']);
