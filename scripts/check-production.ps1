# Run with PowerShell 7. Read-only checks, no lead submissions.
$origin = 'https://anchor-workforce-intelligence.netlify.app'
$failed = 0
foreach ($path in '/', '/robots.txt', '/sitemap.xml') {
    try {
        $response = Invoke-WebRequest "$origin$path" -TimeoutSec 20 -SkipHttpErrorCheck
        if ($response.StatusCode -ne 200) { throw "HTTP $($response.StatusCode)" }
        $body = [string]$response.Content
        switch ($path) {
            '/' {
                foreach ($pattern in '<title>[^<]+', 'name=["'']description', 'name=["'']viewport', '<form\b') {
                    if ($body -notmatch $pattern) { throw "Missing $pattern" }
                }
            }
            '/robots.txt' {
                if ($body -notmatch '(?m)^User-agent:') { throw 'Missing crawler directives' }
            }
            '/sitemap.xml' {
                $xml = [xml]$body
                if ($xml.DocumentElement.LocalName -notin 'urlset','sitemapindex' -or !$xml.SelectSingleNode('//*[local-name()="loc"]')) { throw 'Missing sitemap entries' }
            }
        }
        Write-Output "PASS $path"
    } catch {
        Write-Warning "FAIL $path $_"
        $failed++
    }
}
if ($failed) { exit 1 }
