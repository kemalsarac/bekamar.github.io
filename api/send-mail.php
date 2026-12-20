<?php
declare(strict_types=1);
ini_set('display_errors','0');
ini_set('log_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
define('LOCAL_MOCK', PHP_SAPI === 'cli-server' && ($_SERVER['REMOTE_ADDR'] ?? '') === '127.0.0.1' && getenv('MAIL_MOCK') === '1');
define('PRIVATE_DIR', dirname(__DIR__,2).'/mail-private');
define('RUNTIME', PRIVATE_DIR.'/runtime'.(LOCAL_MOCK && getenv('MOBILE_TEST') === '1' ? '/mobile-'.getmypid() : ''));

function respond(int $status, ?string $error=null): never
{
    global $id, $type;
    http_response_code($status);
    if (isset($type)) {
        $entry = [gmdate('c'),$id,$type,$status,$error ?? (LOCAL_MOCK?'mock':'accepted')];
        file_put_contents(RUNTIME.'/events.log',json_encode($entry)."\n",FILE_APPEND|LOCK_EX);
    }
    echo json_encode(['ok'=>$status===200,'error'=>$error,'mock'=>LOCAL_MOCK,'id'=>$id ?? null]);
    exit;
}

try {
    $id = bin2hex(random_bytes(10));
    require PRIVATE_DIR.'/validate.php';
    $rows = checkRequest(dirname(__DIR__));
    umask(0077);
    if (!is_dir(RUNTIME) && !mkdir(RUNTIME,0700,true) && !is_dir(RUNTIME)) throw new RuntimeException();
    $type = $rows['Talep türü'];
    require PRIVATE_DIR.'/mail.php';
    require PRIVATE_DIR.'/limit.php';
    $mail = prepareMail($rows,$id,$rows['E-posta']);
    if (!LOCAL_MOCK) configureSMTP($mail);
    $fingerprint = hash('sha256',json_encode($rows,JSON_THROW_ON_ERROR));
    $error = limit($fingerprint);
    if ($error) respond($error === 'duplicate'?409:429,$error);
    try {
        if (LOCAL_MOCK) {
            if (!$mail->preSend()) throw new RuntimeException();
            if (in_array(getenv('MOCK_FAILURE'),['connect','auth'],true)) {
                require PRIVATE_DIR.'/failure.php';
                $mail->setSMTPInstance(new FailedSMTP());
                $mail->send();
                throw new RuntimeException();
            }
        } elseif (!$mail->send()) throw new RuntimeException();
    } catch (Throwable) {
        limit($fingerprint,true);
        respond(502,'email_unavailable');
    }
    respond(200);
} catch (Throwable) {
    respond(503,'temporarily_unavailable');
}
