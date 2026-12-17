import {messages} from './languages.js'
// Same language order as the original app. Examples stay in the language of the source.
const rows=`
guided|Guided|分步练习|단계별 연습|Med stöd
pick|Source|资料|자료|Källa
find|Details|信息|정보|Uppgifter
write|Write|写引用|쓰기|Skriv
which|What did you use?|你用了哪种资料？|어떤 자료를 썼나요?|Vilken källa använde du?
next|Enter details|填写信息|정보 입력|Fyll i uppgifterna
compose|Write your citation|写出引用|출처 쓰기|Skriv din källhänvisning
openLink|Open link|打开链接|링크 열기|Öppna länken
see|Look at your source. Fill in what you can find.|看着原文，把找到的信息填进来。|자료를 보면서 찾은 정보를 적으세요.|Titta på källan. Fyll i det du hittar.
back|Back|上一步|뒤로|Tillbaka
chooseBackup|Choose a .sources file saved in Source Shelf Guided.|请选择分步练习版保存的 .sources 文件。|단계별 연습에서 저장한 .sources 파일을 고르세요.|Välj en .sources-fil från Source Shelf med stöd.
practice|Practice example|练习示例|연습 예시|Övningsexempel
myDetails|Your details|你找到的信息|찾은 정보|Dina uppgifter
own|Use your details. Follow the order in the example.|用你找到的信息，按示例的顺序写。|찾은 정보를 예시 순서대로 쓰세요.|Skriv dina uppgifter i samma ordning som i exemplet.
italics|Italics|斜体|기울임꼴|Kursiv
select|Select the words first. Then choose Italics.|先选中文字，再点“斜体”。|먼저 글자를 선택한 후 기울임꼴을 누르세요.|Markera orden först. Välj sedan Kursiv.
check|Check my writing|检查我的引用|내 글 점검하기|Kontrollera min text
focus|Start with these tips|先看看这些提示|먼저 이 부분을 확인하세요|Börja med de här tipsen
review|Read it once more|再读一遍|다시 읽어 보세요|Läs en gång till
compare|Compare names, capitals and punctuation with the example. The check only looks for some patterns.|对照示例检查姓名、大小写和标点。这里只能检查一部分格式。|예시와 이름, 대문자, 문장 부호를 비교하세요. 일부 형식만 확인할 수 있어요.|Jämför namn, stora bokstäver och skiljetecken med exemplet. Kontrollen hittar bara vissa saker.
revise|Keep writing|继续修改|계속 쓰기|Fortsätt skriva
draft|Your citation|你写的引用|내가 쓴 출처|Din källhänvisning
replace|Start a different source?|要换一条资料吗？|다른 자료로 바꿀까요?|Vill du byta källa?
loss|This will clear your current draft. Your shelf will stay the same.|这会清除当前草稿。资料架里的内容会保留。|지금 쓰는 초안이 지워져요. 자료함은 그대로예요.|Ditt utkast tas bort. Dina sparade källor finns kvar.
reset|Start over|重新开始|다시 시작|Börja om
how|Choose MLA or APA. Open your source and find its details. Write the whole entry yourself. Check it, then save your work to the shelf for that style.|选择 MLA 或 APA。打开资料，找到信息。自己写出完整的引用，检查后存入对应的资料架。|MLA나 APA를 고르세요. 원문에서 정보를 찾아 직접 출처를 쓰세요. 확인하고 그 형식의 자료함에 저장하세요.|Välj MLA eller APA. Leta upp uppgifterna i din källa. Skriv hela hänvisningen själv. Kontrollera den och spara i hyllan för den stilen.
safe|Your work stays in this browser. Open link takes you to the website you entered.|你的作业保存在这个浏览器里。点击“打开链接”会前往你输入的网站。|작업은 이 브라우저에 저장돼요. 링크를 열면 입력한 사이트로 이동해요.|Ditt arbete sparas i webbläsaren. Öppna länken går till webbplatsen du skrev in.
sourceTitle|Look for the title at the top.|在上方找标题。|위쪽에서 제목을 찾으세요.|Leta efter rubriken högst upp.
group|Keep a group’s name in its usual order.|团体名称按原来的顺序写。|단체 이름은 그대로 쓰세요.|Skriv gruppens namn som det står.
ma|Write the family name first, then a comma and the given name.|先写姓，加逗号，再写名。|성을 쓰고 쉼표 뒤에 이름을 쓰세요.|Skriv efternamn, komma och förnamn.
aa|Write the family name, a comma and the first letter of each given name with a period.|写姓、逗号，再写名字的首字母，每个字母后加英文句点。|성 뒤에 쉼표를 쓰세요. 이름은 첫 글자만 쓰고 점을 찍으세요.|Skriv efternamn, komma och första bokstaven i varje förnamn med punkt.
md|Write day, month and year. Leave out parts you can’t find.|按日、月、年的顺序写。找不到的部分可以不写。|일, 월, 연도 순으로 쓰세요. 모르는 부분은 빼세요.|Skriv dag, månad och år. Hoppa över det du inte hittar.
ad|Put the date in parentheses. Start with the year.|把日期放在括号里，先写年份。|괄호 안에 연도부터 쓰세요.|Skriv datumet inom parentes. Börja med året.
my|After the publisher, add a comma and the year.|出版社后加逗号，再写年份。|출판사 뒤에 쉼표와 연도를 쓰세요.|Skriv ett komma och året efter förlaget.
ay|Put the year in parentheses. Add a period.|年份放在括号里，右括号后加英文句点。|연도를 괄호에 넣고 뒤에 점을 찍으세요.|Skriv året inom parentes. Sätt punkt efteråt.
mt|Put the page title in quotation marks. Put the period inside.|网页标题加双引号。英文句点放在引号里面。|페이지 제목을 큰따옴표로 묶고 안에 마침표를 쓰세요.|Sätt citattecken runt rubriken. Sätt punkten innanför.
mv|Put the video title in quotation marks.|视频标题加双引号。|영상 제목에 큰따옴표를 쓰세요.|Sätt citattecken runt videons titel.
mb|Use italics for the title. Capitalize the main words in English.|标题用斜体。英文标题的主要单词首字母大写。|제목을 기울여 쓰세요. 영어 제목의 주요 단어는 대문자로 시작해요.|Skriv titeln i kursiv stil. Börja viktiga ord i engelska titlar med stor bokstav.
at|Use italics. Use capitals as in a sentence. Keep names capitalized.|标题用斜体。像写英文句子一样，开头和专有名词首字母大写。|제목을 기울여 쓰세요. 영어 문장처럼 첫 단어와 이름은 대문자로 시작해요.|Skriv titeln i kursiv stil. Använd stor bokstav som i en mening och i namn.
ms|Put the website name in italics. Add a publisher only if different.|网站名称用斜体。发布方名称不同时才加上。|사이트 이름은 기울여 쓰세요. 발행처 이름이 다를 때만 덧붙이세요.|Skriv webbplatsens namn i kursiv stil. Ta bara med utgivaren om namnet är ett annat.
as|Add the site name unless it matches the author.|如果网站名称和作者相同，就不用再写。|사이트 이름이 글쓴이와 같으면 한 번만 쓰세요.|Skriv webbplatsens namn om det skiljer sig från författarens.
ml|Add the link and a period. You can add when you visited.|写上链接和英文句点。也可以加上访问日期。|링크 뒤에 점을 찍으세요. 방문 날짜도 쓸 수 있어요.|Skriv länken och en punkt. Du kan lägga till besöksdatum.
al|End with the full link. Leave off the final period.|最后写完整链接，末尾不加句点。|마지막에 전체 링크를 쓰고 점은 찍지 마세요.|Avsluta med hela länken utan punkt efter.
pub|End with the publisher and a period.|最后写出版社并加英文句点。|출판사 뒤에 점을 찍으세요.|Avsluta med förlaget och en punkt.
channel|Start with the name of the channel.|先写频道名称。|채널 이름부터 쓰세요.|Börja med kanalens namn.
upload|Use italics for the site. Write “uploaded by” before the channel.|网站名称用斜体。频道名称前写 uploaded by。|사이트 이름을 기울여 쓰고 채널 앞에 uploaded by를 쓰세요.|Skriv webbplatsen i kursiv stil. Skriv uploaded by före kanalnamnet.
videoTag|Add [Video] after the title, then the site name.|标题后加 [Video]，再写网站名称。|제목 뒤에 [Video]를 넣고 사이트 이름을 쓰세요.|Skriv [Video] efter titeln och sedan webbplatsens namn.
imgTag|After the title, describe the image in brackets, like [Photograph].|标题后用方括号写图片类型，如 [Photograph]。|제목 뒤에 [Photograph]처럼 이미지 종류를 대괄호에 쓰세요.|Skriv bildtypen inom hakparenteser efter titeln, som [Photograph].
inText|In your writing only|只在正文中写|본문에만 쓰기|Bara i texten
talk|A private interview goes in your text. It stays off the References page.|私人采访只写在正文中，不列入参考文献。|개인 인터뷰는 본문에만 쓰고 참고문헌에는 넣지 않아요.|En privat intervju anges i texten och ska inte stå i referenslistan.
person|Give the first initial, family name and full interview date.|写名字首字母、姓和完整的采访日期。|이름 첫 글자, 성, 인터뷰 날짜를 모두 쓰세요.|Skriv förnamnets första bokstav, efternamn och hela datumet.
inter|Write “Personal interview.” Then give the date.|写 Personal interview. 然后写日期。|Personal interview. 다음에 날짜를 쓰세요.|Skriv Personal interview. och sedan datumet.
noDate|No date? Use (n.d.).|没有日期？写 (n.d.).|날짜가 없으면 (n.d.).를 쓰세요.|Saknas datum? Skriv (n.d.).
skip|No date? Leave it out.|没有日期就略过。|날짜가 없으면 빼세요.|Saknas datum? Hoppa över det.
also|Use each tip to find that part in the example.|点击提示，查看示例中对应的部分。|도움말을 누르면 예시에서 해당 부분을 볼 수 있어요.|Tryck på ett tips för att se delen i exemplet.
noAuthor|No author? Start with the title.|没有作者？从标题开始写。|글쓴이가 없으면 제목부터 쓰세요.|Saknas författare? Börja med titeln.
order|Check the order of the parts against the example.|对照示例检查各部分的顺序。|예시와 순서를 비교하세요.|Jämför ordningen med exemplet.
missing|Look again for this detail|再检查这项信息|이 정보를 다시 확인하세요|Kontrollera denna uppgift
end|Check the punctuation at the end.|检查末尾的标点。|마지막 문장 부호를 확인하세요.|Kontrollera tecknet på slutet.
pair|Use one * on each side of the words in italics.|斜体文字前后各加一个 *。|기울일 말 앞뒤에 *를 하나씩 쓰세요.|Sätt en * på var sida om orden som ska vara kursiva.
same|Check that you used your own source. The example is for practice.|请用自己的资料。示例只用来练习。|예시 대신 내 자료를 썼는지 확인하세요.|Kontrollera att du använde din egen källa. Exemplet är för övning.
`
for(const line of rows.trim().split('\n')){
 const [key,...values]=line.split('|')
 messages[key]=values
}
