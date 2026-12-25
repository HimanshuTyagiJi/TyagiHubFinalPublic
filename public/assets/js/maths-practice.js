
const MathEngine = {
    rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
    shuffle(array) { 
        let currentIndex = array.length, randomIndex;
        while (currentIndex !== 0) {
            randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    },
    gcf(a, b) { return b === 0 ? a : this.gcf(b, a % b); },
    getQ() {
        // Randomly pick a category index from 0 to 14
        let type = this.rand(0, 14);
        let q = {};
        
        if (type === 0) {
            // 1. Time & Work
            let A = this.rand(10, 20); let B = this.rand(15, 30); while(A === B) B = this.rand(15, 30);
            let d = this.rand(2, 5); let totalW = A * B; let workDone = d * (totalW/A + totalW/B);
            let remFraction = (totalW - workDone) / totalW;
            q.category = { en: "Time & Work", hi: "समय और कार्य" };
            q.text = {
                en: `A can do a piece of work in ${A} days and B can do the same work in ${B} days. If they work together for ${d} days, what fraction of the work will be left?`,
                hi: `A किसी कार्य को ${A} दिनों में पूरा कर सकता है और B उसी कार्य को ${B} दिनों में पूरा कर सकता है। यदि वे ${d} दिनों तक एक साथ कार्य करते हैं, तो कार्य का कितना हिस्सा शेष बचेगा?`
            };
            q.steps = {
                en: [`(A+B)'s 1 day work = 1/${A} + 1/${B} = ${(A+B)}/${A*B}`, `Work in ${d} days = ${d*A + d*B}/${A*B}`, `Remaining = 1 - (${d*A + d*B}/${A*B})`],
                hi: [`A और B का 1 दिन का कार्य = 1/${A} + 1/${B}`, `शेष कार्य = 1 - (${d*A + d*B}/${A*B})`]
            };
            let ans = `1 - (${d*(A+B)}/${A*B})`;
            q.options = { en: [ans, `1 - (${(d+1)*(A+B)}/${A*B})`, `${d*(A+B)}/${A*B}`, `1/${A*B}`] };
            q.correctIndex = 0;
        } 
        else if (type === 1) {
            // 2. Profit & Loss
            let cp = this.rand(20, 50) * 10; let p = this.rand(2, 6) * 5; let sp = cp * (100 + p) / 100;
            q.category = { en: "Profit & Loss", hi: "लाभ और हानि" };
            q.text = {
                en: `A shopkeeper sells an article for Rs. ${sp}, gaining ${p}%. Find the cost price.`,
                hi: `दुकानदार किसी वस्तु को ${sp} रुपये में बेचकर ${p}% लाभ कमाता है। क्रय मूल्य ज्ञात कीजिए।`
            };
            q.steps = { en: [`CP = (SP × 100) / (100 + P%) = (${sp} × 100) / 1${p} = Rs. ${cp}`], hi: [`क्रय मूल्य = (विक्रय मूल्य × 100) / (100 + लाभ%)`] };
            q.options = { en: [`Rs. ${cp}`, `Rs. ${cp+20}`, `Rs. ${cp-10}`, `Rs. ${cp+50}`] }; q.correctIndex = 0;
        }
        else if (type === 2) {
            // 3. Simple Interest
            let p = this.rand(10, 50) * 100; let r = this.rand(5, 15); let t = this.rand(2, 5); let si = (p * r * t) / 100;
            q.category = { en: "Simple Interest", hi: "साधारण ब्याज" };
            q.text = { en: `Find the simple interest on Rs. ${p} at ${r}% per annum for ${t} years.`, hi: `${p} रुपये पर ${r}% प्रति वर्ष की दर से ${t} वर्षों का साधारण ब्याज?` };
            q.steps = { en: [`SI = (P × R × T) / 100 = (${p} × ${r} × ${t}) / 100 = Rs. ${si}`], hi: [`SI = (P × R × T) / 100 = ${si} रुपये`] };
            q.options = { en: [`Rs. ${si}`, `Rs. ${si+100}`, `Rs. ${si-50}`, `Rs. ${si+20}`] }; q.correctIndex = 0;
        }
        else if (type === 3) {
            // 4. Speed & Distance
            let len = this.rand(1, 4) * 50; // 50 to 200
            let speedKmph = this.rand(2, 6) * 18; // 36 to 108 km/h
            let speedMs = speedKmph * 5 / 18;
            let time = len / speedMs;
            q.category = { en: "Speed & Distance", hi: "चाल और दूरी" };
            q.text = {
                en: `A train ${len}m long is running at a speed of ${speedKmph} km/hr. Find the time taken to cross a pole.`,
                hi: `${len} मीटर लंबी ट्रेन ${speedKmph} किमी/घंटा की गति से चल रही है। खंभे को पार करने में लगा समय?`
            };
            q.steps = { en: [`Speed in m/s = ${speedKmph} × (5/18) = ${speedMs} m/s`, `Time = Distance / Speed = ${len} / ${speedMs} = ${time} sec`], hi: [`समय = दूरी / गति`] };
            q.options = { en: [`${time} sec`, `${time+2} sec`, `${time-1} sec`, `${time+5} sec`] }; q.correctIndex = 0;
        }
        else if (type === 4) {
            // 5. Algebra (Quadratic)
            let a = 1; let r1 = this.rand(1, 5); let r2 = this.rand(-5, -1);
            let b = -(r1 + r2); let c = r1 * r2;
            let signB = b >= 0 ? `+${b}` : b;
            q.category = { en: "Algebra", hi: "बीजगणित" };
            q.text = { en: `Find the roots of the equation x² ${signB}x ${c} = 0.`, hi: `समीकरण x² ${signB}x ${c} = 0 के मूल ज्ञात कीजिए।` };
            q.steps = { en: [`Sum of roots = ${-b}, Product = ${c}`, `Roots are ${r1}, ${r2}`], hi: [`मूलों का योग = ${-b}, गुणनफल = ${c}`] };
            q.options = { en: [`${r1}, ${r2}`, `${-r1}, ${-r2}`, `${r1}, ${-r2}`, `${r2}, ${-r1}`] }; q.correctIndex = 0;
        }
        else if (type === 5) {
            // 6. Compound Interest
            let p = this.rand(1, 5) * 1000; let r = 10; let t = 2;
            let amt = p * Math.pow(1 + r/100, t); let ci = amt - p;
            q.category = { en: "Compound Interest", hi: "चक्रवृद्धि ब्याज" };
            q.text = { en: `Find compound interest on Rs. ${p} at ${r}% p.a. for ${t} years compounded annually.`, hi: `${p} रुपये पर ${r}% वार्षिक दर से ${t} वर्षों का चक्रवृद्धि ब्याज?` };
            q.steps = { en: [`Amount = P(1 + R/100)^T = ${p}(1.1)^2 = ${amt}`, `CI = ${amt} - ${p} = ${ci}`], hi: [`CI = मिश्रधन - मूलधन`] };
            q.options = { en: [`Rs. ${ci}`, `Rs. ${ci+50}`, `Rs. ${ci-50}`, `Rs. ${ci+100}`] }; q.correctIndex = 0;
        }
        else if (type === 6) {
            // 7. Trigonometry
            let angle = 30; let shadow = this.rand(10, 50); let height = `${shadow}/√3`;
            q.category = { en: "Trigonometry", hi: "त्रिकोणमिति" };
            q.text = { en: `The length of the shadow of a tower is ${shadow}m when the sun's elevation is 30°. Find the tower's height.`, hi: `सूर्य का उन्नयन कोण 30° होने पर टावर की छाया ${shadow}m है। ऊंचाई ज्ञात करें।` };
            q.steps = { en: [`tan(30°) = Height / Base`, `1/√3 = H / ${shadow} ⟹ H = ${shadow}/√3 m`], hi: [`tan(30°) = 1/√3`] };
            q.options = { en: [`${shadow}/√3 m`, `${shadow}√3 m`, `${shadow/2} m`, `${shadow} m`] }; q.correctIndex = 0;
        }
        else if (type === 7) {
            // 8. Mensuration (Cylinder)
            let r = this.rand(1, 4) * 7; let h = this.rand(5, 10);
            let vol = (22/7) * r * r * h;
            q.category = { en: "Mensuration", hi: "क्षेत्रमिति" };
            q.text = { en: `Find the volume of a cylinder with radius ${r}cm and height ${h}cm. (Use π=22/7)`, hi: `त्रिज्या ${r}cm और ऊंचाई ${h}cm वाले बेलन का आयतन ज्ञात करें।` };
            q.steps = { en: [`Volume = πr²h = (22/7) × ${r}² × ${h} = ${vol} cm³`], hi: [`आयतन = πr²h`] };
            q.options = { en: [`${vol} cm³`, `${vol+100} cm³`, `${vol-154} cm³`, `${vol*2} cm³`] }; q.correctIndex = 0;
        }
        else if (type === 8) {
            // 9. Percentage (Successive)
            let d1 = 20; let d2 = 10; let eq = d1 + d2 - (d1*d2)/100;
            q.category = { en: "Percentages", hi: "प्रतिशत" };
            q.text = { en: `Find the single discount equivalent to successive discounts of ${d1}% and ${d2}%.`, hi: `${d1}% और ${d2}% की क्रमिक छूट के समतुल्य एकल छूट ज्ञात कीजिए।` };
            q.steps = { en: [`Equivalent Discount = A + B - (AB/100) = ${d1} + ${d2} - (${d1*d2}/100) = ${eq}%`], hi: [`समतुल्य छूट = A + B - (AB/100)`] };
            q.options = { en: [`${eq}%`, `${d1+d2}%`, `${eq+2}%`, `${eq-2}%`] }; q.correctIndex = 0;
        }
        else if (type === 9) {
            // 10. Number System
            let n = this.rand(2, 9); let p = this.rand(50, 99);
            q.category = { en: "Number System", hi: "संख्या पद्धति" };
            q.text = { en: `What is the unit digit of ${n}^${p}?`, hi: `${n}^${p} का इकाई अंक क्या है?` };
            q.steps = { en: [`Cyclicity of ${n} is usually 4. Find ${p} mod 4.`, `Calculate unit digit based on remainder.`], hi: [`इकाई अंक की चक्रीयता का उपयोग करें`] };
            let rem = p % 4; if(rem === 0) rem = 4;
            let ans = Math.pow(n, rem) % 10;
            q.options = { en: [`${ans}`, `${(ans+1)%10}`, `${(ans+2)%10}`, `${(ans+3)%10}`] }; q.correctIndex = 0;
        }
        else if (type === 10) {
            // 11. Probability
            let balls = [this.rand(3, 7), this.rand(2, 5)]; // Red, Green
            let total = balls[0] + balls[1];
            q.category = { en: "Probability", hi: "प्रायिकता" };
            q.text = { en: `A bag contains ${balls[0]} red and ${balls[1]} green balls. If one ball is drawn randomly, what is the probability it is red?`, hi: `एक थैले में ${balls[0]} लाल और ${balls[1]} हरी गेंदें हैं। लाल गेंद निकलने की प्रायिकता?` };
            q.steps = { en: [`P(Red) = (Favorable Outcomes) / (Total) = ${balls[0]}/${total}`], hi: [`प्रायिकता = अनुकूल / कुल`] };
            q.options = { en: [`${balls[0]}/${total}`, `${balls[1]}/${total}`, `1/${total}`, `${balls[0]-1}/${total}`] }; q.correctIndex = 0;
        }
        else if (type === 11) {
            // 12. Ratio & Proportion
            let a = this.rand(2, 5); let b = this.rand(3, 7); while(a===b) b=this.rand(3, 7);
            let diff = this.rand(2, 5) * 10;
            let valA = a * (diff / Math.abs(a-b)); let valB = b * (diff / Math.abs(a-b));
            q.category = { en: "Ratio", hi: "अनुपात" };
            q.text = { en: `Two numbers are in the ratio ${a}:${b}. If their difference is ${diff}, find the smaller number.`, hi: `दो संख्याएँ ${a}:${b} के अनुपात में हैं। अंतर ${diff} है, छोटी संख्या?` };
            q.steps = { en: [`Ratio diff = ${Math.abs(a-b)} units = ${diff}`, `1 unit = ${diff / Math.abs(a-b)}`, `Smaller number = ${Math.min(valA, valB)}`], hi: [`अनुपात का अंतर = वास्तविक अंतर`] };
            q.options = { en: [`${Math.min(valA, valB)}`, `${Math.max(valA, valB)}`, `${Math.min(valA, valB)-10}`, `${Math.max(valA, valB)+10}`] }; q.correctIndex = 0;
        }
        else if (type === 12) {
            // 13. Average
            let n = this.rand(5, 10); let avg = this.rand(20, 50); let inc = this.rand(1, 4);
            q.category = { en: "Average", hi: "औसत" };
            q.text = { en: `The average weight of ${n} students is ${avg} kg. If the teacher's weight is included, the average increases by ${inc} kg. Find teacher's weight.`, hi: `${n} छात्रों का औसत भार ${avg} kg है। शिक्षक का भार जोड़ने पर औसत ${inc} kg बढ़ जाता है। शिक्षक का भार?` };
            let newAvg = avg + inc; let teachW = newAvg + (n * inc);
            q.steps = { en: [`Teacher's Weight = New Avg + (Old count × Increase) = ${newAvg} + (${n} × ${inc}) = ${teachW} kg`], hi: [`शिक्षक का भार = नया औसत + वृद्धि`] };
            q.options = { en: [`${teachW} kg`, `${teachW-10} kg`, `${teachW+5} kg`, `${teachW+10} kg`] }; q.correctIndex = 0;
        }
        else if (type === 13) {
            // 14. Mixture & Alligation
            let p1 = this.rand(20, 40); let p2 = this.rand(60, 80); let mix = this.rand(45, 55);
            let r1 = Math.abs(mix - p2); let r2 = Math.abs(mix - p1);
            let gcd = this.gcf(r1, r2); r1/=gcd; r2/=gcd;
            q.category = { en: "Mixtures", hi: "मिश्रण" };
            q.text = { en: `In what ratio must grocer mix two varieties of tea worth Rs. ${p1}/kg and Rs. ${p2}/kg so that mixture is worth Rs. ${mix}/kg?`, hi: `${p1}/kg और ${p2}/kg वाली चाय को किस अनुपात में मिलाया जाए कि मिश्रण ${mix}/kg का हो?` };
            q.steps = { en: [`By alligation: Ratio = (${p2} - ${mix}) : (${mix} - ${p1}) = ${Math.abs(mix-p2)} : ${Math.abs(mix-p1)} = ${r1}:${r2}`], hi: [`एलिगेशन का नियम लगाएँ`] };
            q.options = { en: [`${r1}:${r2}`, `${r2}:${r1}`, `${r1+1}:${r2}`, `${r1}:${r2+1}`] }; q.correctIndex = 0;
        }
        else {
            // 15. Geometry (Circles)
            let rad = this.rand(2, 6) * 7; let arcDeg = this.rand(1, 4) * 30; // 30 to 120
            let arcLen = (arcDeg/360) * 2 * (22/7) * rad;
            q.category = { en: "Geometry", hi: "ज्यामिति" };
            q.text = { en: `Find the length of an arc of a circle with radius ${rad}cm that subtends an angle of ${arcDeg}° at the center. (π=22/7)`, hi: `त्रिज्या ${rad}cm वाले वृत्त के उस चाप की लंबाई क्या है जो केंद्र पर ${arcDeg}° का कोण बनाता है?` };
            q.steps = { en: [`Arc Length = (θ/360) × 2πr = (${arcDeg}/360) × 2 × (22/7) × ${rad} = ${arcLen} cm`], hi: [`चाप की लंबाई = (θ/360) × 2πr`] };
            q.options = { en: [`${arcLen} cm`, `${arcLen+11} cm`, `${arcLen-11} cm`, `${arcLen*2} cm`] }; q.correctIndex = 0;
        }
        
        q.options.hi = [...q.options.en];
        
        // Ensure options are unique by taking Set, if dupes exist, append space (hack for radio uniqueness)
        // Then shuffle
        let ops = q.options.en.map((opt, i) => ({ opt, isCorrect: i === q.correctIndex }));
        this.shuffle(ops);
        q.options.en = ops.map(o => o.opt);
        q.options.hi = ops.map(o => o.opt);
        q.correctIndex = ops.findIndex(o => o.isCorrect);
        
        return q;
    }
};

const TT=1800; // 30 minutes
let aQ=[], ci=0, uA=[], tI=null, sL=TT, lg='en';

const L = {
    en: { answered: 'Answered:', skip: 'Skip', next: 'Next', submit: 'Submit', correct: 'Correct', wrong: 'Wrong', skipped: 'Skipped', yourAns: 'Your Ans:', corrAns: 'Correct Ans:', notAtt: 'Not Attempted', solTitle: 'Detailed Solutions', stepHead: 'Step-by-Step Solution', finalAns: 'Final Answer:', concept: 'Concept', excellent: 'Excellent! Outstanding Performance!', good: 'Good Job!', average: 'Average. Practice More.', poor: 'Needs Improvement!' },
    hi: { answered: 'उत्तर दिए:', skip: 'छोड़ें', next: 'अगला', submit: 'जमा करें', correct: 'सही', wrong: 'गलत', skipped: 'छोड़ा गया', yourAns: 'आपका उत्तर:', corrAns: 'सही उत्तर:', notAtt: 'प्रयास नहीं किया', solTitle: 'विस्तृत समाधान', stepHead: 'चरण-दर-चरण समाधान', finalAns: 'अंतिम उत्तर:', concept: 'अवधारणा', excellent: 'उत्कृष्ट प्रदर्शन!', good: 'अच्छा किया!', average: 'औसत। और अभ्यास करें।', poor: 'सुधार की आवश्यकता है!' }
};
const t = k => L[lg][k] || L.en[k];

function shuffle(a) {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
}

document.addEventListener('DOMContentLoaded', () => {
    if(true) {
        startTest();
    } else {
        document.getElementById('q-text').textContent = "No questions found in database.";
    }
});

function toggleLang(lang) {
    lg = lang;
    const plEn = document.getElementById('pl-btn-en');
    const plHi = document.getElementById('pl-btn-hi');
    if (plEn && plHi) {
        if (lg === 'en') { plEn.classList.add('active'); plHi.classList.remove('active'); }
        else { plHi.classList.add('active'); plEn.classList.remove('active'); }
    }
    
    // Update static labels
    const pTitle = document.getElementById('palette-title'); if(pTitle) pTitle.textContent = lg==='en'?'Questions':'प्रश्न';
    const lTime = document.getElementById('label-time'); if(lTime) lTime.textContent = lg==='en'?'Time:':'समय:';
    
    if(document.getElementById('screen-quiz').classList.contains('active')) {
        renderQ();
    }
}

function startTest() {
    let generatedQ = [];
    for(let i=0; i<30; i++) {
        generatedQ.push(MathEngine.getQ());
    }
    aQ = generatedQ;
    uA = new Array(aQ.length).fill(-1);
    ci = 0; sL = TT;
    
    document.getElementById('screen-result').style.display = 'none';
    document.getElementById('screen-quiz').style.display = 'block';
    
    buildDots();
    renderQ();
    startTimer();
}

function buildDots() {
    const w = document.getElementById('question-palette');
    w.innerHTML = '';
    aQ.forEach((_, i) => {
        const d = document.createElement('div');
        d.className = 'palette-item unvisited';
        d.textContent = i + 1;
        d.id = 'dot-' + i;
        d.onclick = () => { ci = i; renderQ(); };
        w.appendChild(d);
    });
}

function updDot(i, s) {
    const d = document.getElementById('dot-' + i);
    if (d) {
        if (s === 'active') d.className = 'palette-item current';
        else if (s === 'answered') d.className = 'palette-item answered';
        else if (s === 'skipped') d.className = 'palette-item skipped';
        else d.className = 'palette-item unvisited';
    }
}

function renderQ() {
    const q = aQ[ci];
    
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
    
    setTxt('q-category', q.category[lg] || q.category.en);
    setHtml('q-text', `<b>Q${ci+1}.</b> ${q.text[lg] || q.text.en}`);
    
    const isLast = (ci === aQ.length - 1);
    const bn = document.getElementById('btn-next');
    if (bn) bn.textContent = isLast ? t('submit') : t('next');
    
    const grid = document.getElementById('options-grid');
    if (grid) {
        grid.innerHTML = '';
        const opts = q.options[lg] || q.options.en;
        ['A', 'B', 'C', 'D'].forEach((lbl, idx) => {
            const lblEl = document.createElement('label');
            const isSel = (uA[ci] === idx);
            if(isSel) lblEl.classList.add('selected');
            
            lblEl.innerHTML = `<input type="radio" name="mathq" value="${idx}" ${isSel ? 'checked' : ''}><span>${opts[idx]}</span>`;
            lblEl.onclick = () => selOpt(idx);
            grid.appendChild(lblEl);
        });
    }
    
    aQ.forEach((_, i) => {
        let st = 'unvisited';
        if (i === ci) st = 'active';
        else if (uA[i] === -2) st = 'skipped';
        else if (uA[i] !== -1) st = 'answered';
        updDot(i, st);
    });
}

function selOpt(idx) {
    uA[ci] = idx;
    const grid = document.getElementById('options-grid');
    if(grid) {
        Array.from(grid.children).forEach((child, i) => {
            if(i === idx) child.classList.add('selected');
            else child.classList.remove('selected');
        });
    }
    updDot(ci, 'answered');
}

function skipQuestion() {
    if (uA[ci] !== -1) return; // Cannot skip if already answered
    uA[ci] = -2;
    updDot(ci, 'skipped');
    if (ci < aQ.length - 1) { ci++; renderQ(); } 
    else submitTest();
}

function nextQuestion() {
    if (ci < aQ.length - 1) { ci++; renderQ(); } 
    else submitTest();
}

function startTimer() {
    clearInterval(tI);
    updTimer();
    tI = setInterval(() => {
        sL--;
        updTimer();
        if (sL <= 0) { clearInterval(tI); submitTest(); }
    }, 1000);
}

function updTimer() {
    const m = Math.floor(sL / 60).toString().padStart(2, '0');
    const s = (sL % 60).toString().padStart(2, '0');
    const td = document.getElementById('timer-display');
    if(td) td.textContent = m + ':' + s;
}

function submitTest() {
    clearInterval(tI);
    document.getElementById('screen-quiz').style.display = 'none';
    document.getElementById('screen-result').style.display = 'block';
    
    let corr=0, wr=0, skip=0;
    aQ.forEach((q, i) => {
        if(uA[i] === q.correctIndex) corr++;
        else if(uA[i] === -1 || uA[i] === -2) skip++;
        else wr++;
    });
    
    const acc = corr + wr > 0 ? Math.round((corr/(corr+wr))*100) : 0;
    const marks = (corr * 2) - (wr * 0.5);
    
    document.getElementById('score-big-num').textContent = marks;
    document.getElementById('score-max-num').textContent = aQ.length * 2;
    
    document.getElementById('stat-correct').textContent = corr;
    document.getElementById('stat-wrong').textContent = wr;
    document.getElementById('stat-skip').textContent = skip;
    document.getElementById('stat-accuracy').textContent = acc + '%';
    
    const fill = document.getElementById('score-ring-fill');
    if(fill) {
        const pct = Math.max(0, (marks / (aQ.length * 2)) * 100);
        fill.style.strokeDasharray = `${pct}, 100`;
    }
    
    const badge = document.getElementById('score-badge');
    if(badge) {
        if(acc >= 90) badge.textContent = t('excellent');
        else if(acc >= 70) badge.textContent = t('good');
        else if(acc >= 50) badge.textContent = t('average');
        else badge.textContent = t('poor');
    }
    
    const tTaken = TT - sL;
    const m = Math.floor(tTaken/60);
    const s = tTaken % 60;
    document.getElementById('result-time-taken').textContent = `Time taken: ${m}m ${s}s`;
    
    renderSolutions();
}

function renderSolutions() {
    const w = document.getElementById('solutions-section');
    w.innerHTML = '';
    
    aQ.forEach((q, i) => {
        const card = document.createElement('div');
        card.className = 'question-block review';
        
        let header = `<h5>Q${i+1}. ${q.category[lg] || q.category.en}</h5>`;
        let qtext = `<p class="question">${q.text[lg] || q.text.en}</p>`;
        
        let optsHtml = '<div class="options">';
        const opts = q.options[lg] || q.options.en;
        opts.forEach((opt, idx) => {
            let cls = '';
            let lbl = '';
            if (idx === q.correctIndex) { cls = 'correct-option'; lbl = ' ✓'; }
            else if (idx === uA[i] && uA[i] !== q.correctIndex) { cls = 'incorrect-option'; lbl = ' ✗'; }
            optsHtml += `<label class="${cls}"><input type="radio" disabled ${idx === uA[i] ? 'checked' : ''}><span>${opt}${lbl}</span></label>`;
        });
        optsHtml += '</div>';
        
        let stepsHtml = '';
        if (q.steps) {
            const steps = q.steps[lg] || q.steps.en;
            if(steps) {
                stepsHtml += `<div class="explanation"><strong>${t('stepHead')}:</strong><br>`;
                steps.forEach(s => stepsHtml += `• ${s}<br>`);
                stepsHtml += `</div>`;
            }
        }
        if (q.concept) {
            const c = q.concept[lg] || q.concept.en;
            if(c) stepsHtml += `<div class="explanation" style="margin-top:8px; background:var(--clr-accent-glow);"><strong>${t('concept')}:</strong> ${c}</div>`;
        }
        
        card.innerHTML = header + qtext + optsHtml + stepsHtml;
        w.appendChild(card);
    });
}

function playAgain() {
    startTest();
}



