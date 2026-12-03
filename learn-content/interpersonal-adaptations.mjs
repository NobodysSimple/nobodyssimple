// Relationship-centred source adaptations, not individually authored case histories.
const scenarios={
  "10": [
    "Two friends talk after spending time with people they know.",
    "I spent a lot of the time worrying about how I came across.",
    "What were you expecting the others to notice?",
    "Distinguish what you observe from what you imagine others see.",
    "Try a manageable interaction and compare what happens with your prediction.",
    "Keep useful communication supports; actual ridicule or exclusion deserves attention in its own right."
  ],
  "11": [
    "Two relatives discuss ongoing demands on one family member.",
    "I feel like I'm always available for everyone and it's getting harder to recover.",
    "How much say do you have in what is expected of you?",
    "Identify what is expected of you, what control you have and what help is available.",
    "Ask for a specific shared responsibility or protected time.",
    "Explore practical support if demands cannot safely be reduced. Occupational burnout specifically concerns work; family strain is distinct."
  ],
  "12": [
    "Two friends discuss feeling disconnected from people they care about.",
    "I miss feeling close to somebody.",
    "What kind of contact would actually feel meaningful to you?",
    "Identify whether you miss companionship, being understood or a particular relationship.",
    "Invite a trusted person to talk or spend time together in a way that suits you both.",
    "Consider new opportunities or support with genuine barriers if existing relationships cannot meet the need."
  ],
  "13": [
    "Two friends discuss their online habits and time together.",
    "Our conversations sometimes get interrupted by what's happening on our phones.",
    "How do you feel about the time you spend online together or separately?",
    "Say when you want shared attention and when independent online time is fine.",
    "Choose a stopping point or adjust an interface feature if relevant.",
    "Review whether the change helps without monitoring or controlling each other."
  ],
  "14": [
    "Two relatives discuss a claim shared in their family group chat.",
    "Someone we know shared this and I'm not sure what to believe.",
    "What information would help us assess the claim?",
    "Clarify what is being asserted, separately from who shared it.",
    "Check the original source and independent evidence before forwarding it.",
    "Share a correction respectfully, or stop an unproductive argument without judging the person's character."
  ],
  "15": [
    "Two family members discuss how they coordinate everyday plans.",
    "Sometimes an ordinary request takes more effort than the other person seems to realise.",
    "What part of the request is difficult?",
    "Identify the actual barrier rather than assuming unwillingness.",
    "Request an adjustment such as written instructions or advance notice when relevant.",
    "Review whether it helps both people. Support needs vary and a single behaviour is not diagnostic."
  ],
  "16": [
    "Two loved ones discuss how difficulty sleeping affects their plans.",
    "I've been struggling with sleep and I'm worried about letting you down.",
    "What happens when you try to rest?",
    "Explain how the sleep difficulty affects you and discuss realistic flexibility.",
    "Consider a relevant adjustment to the environment or routine.",
    "Seek appropriate assessment for persistent sleep problems; a conversation is not a complete treatment."
  ],
  "17": [
    "Two friends discuss a change in how one feels about seeing people.",
    "I haven't felt much like seeing people lately, even people I care about.",
    "What has that been like for you?",
    "Ask for the kind of contact you want, such as a brief conversation.",
    "Consider whether energy, loss, illness or practical barriers are getting in the way.",
    "Seek support for persistent distress; friends can offer company without being expected to provide treatment."
  ],
  "18": [
    "Two relatives discuss an unexpected message asking one to do something.",
    "I've been sent a message and I'm not sure the request is genuine.",
    "Could we check who it actually came from before acting?",
    "Pause before sharing money or information.",
    "Verify the sender through a separate trusted channel using details you already know.",
    "If you have already acted, contact the relevant bank or provider promptly."
  ],
  "19": [
    "Two friends discuss expectations about how they should behave in relationships.",
    "Sometimes I feel there are things I'm supposed to do just because of who I am.",
    "Where do you think that expectation comes from?",
    "Consider whether the expectation reflects your own values.",
    "Express preferences while respecting the other person's freedom to disagree.",
    "If disclosure is met with ridicule, consider another source of support and what you wish to share."
  ],
  "20": [
    "Two adult friends discuss nicotine use when spending time together.",
    "I've noticed that my urges can change depending on who I'm with.",
    "What do you notice before and after an urge?",
    "Notice what precedes an urge and what using nicotine does in that moment.",
    "If you want to change your use, ask friends to support a different routine without policing you.",
    "Consider cessation support where needed; the approach depends on smoking and vaping history."
  ],
  "21": [
    "Two friends discuss a difficult exchange with someone close.",
    "I want to understand something that came up when we were talking.",
    "What happened?",
    "If safe, return to the particular statement, action or evidence at issue.",
    "Ask for clarification, suggest a pause or decline to continue an insulting or circular conversation.",
    "You need not establish a diagnosis to seek support or set a limit. Where retaliation is possible, plan privately."
  ],
  "01": [
    "A friend is trying to understand a recurring difficulty with someone close.",
    "I keep coming away from our conversations feeling unheard.",
    "What happens when you bring up something that matters to you?",
    "Describe the behaviour that affected you and ask for a specific repair.",
    "Notice whether they respond to your concern or repeatedly dismiss it.",
    "If the pattern persists, consider what you share with them and what involvement feels sustainable."
  ],
  "02": [
    "Two friends discuss an uncomfortable request from a loved one.",
    "I agreed to something yesterday and wondered whether I actually felt free to say no.",
    "What did you think would happen if you refused?",
    "Clarify the actual request and whether refusal is genuinely possible.",
    "Ask for time or decline if you are able to do so safely.",
    "Where intimidation or dependence makes refusal risky, seek confidential support and plan privately."
  ],
  "03": [
    "Two friends discuss closeness with someone they love.",
    "When things feel uncertain between us, I notice I react differently.",
    "What happens between you when that feeling comes up?",
    "Explain what kind of contact or space you need.",
    "Agree on a realistic time to reconnect or a mutually acceptable pattern of contact.",
    "If agreements are repeatedly ignored or punished, consider the relationship itself rather than assigning an attachment label."
  ],
  "04": [
    "Two friends talk about a conversation one keeps replaying.",
    "I keep going back over what happened between us.",
    "Does thinking about it give you new information?",
    "Identify a specific question or decision that would actually help.",
    "Ask once if appropriate, set a time to revisit the issue, or turn to something else you value.",
    "If the same difficulty repeatedly occurs, discuss the pattern rather than trying to think it away."
  ],
  "05": [
    "Two friends discuss an uncomfortable request from a loved one.",
    "I want to be honest about what I need without making things worse.",
    "What would you want the other person to understand?",
    "Describe the specific issue and the request or limit you wish to communicate.",
    "Negotiate where you want to; you can also decline without negotiating away a necessary limit.",
    "If refusal is punished or threatened, confidential support may be safer than confrontation."
  ],
  "06": [
    "Two friends discuss anxiety about seeing someone they care about.",
    "I want to see them, but I'm worrying about how it might go.",
    "What are you expecting to happen?",
    "Identify what you predict and what you actually know.",
    "If safe and appropriate, ask for information or test one specific prediction in a manageable interaction.",
    "Real danger, persistent distress or unfamiliar physical symptoms may require support or assessment rather than an anxiety exercise."
  ],
  "07": [
    "Two friends talk after a difficult exchange with a loved one.",
    "I'm trying to make sense of how I felt when we spoke.",
    "What did you notice about the feeling and what happened next?",
    "Name the feeling tentatively and consider what it may be responding to.",
    "Ask whether the other person can listen, help with the issue or give you space.",
    "A pause may help with intensity; real harm or an unmet need may require a conversation or a boundary."
  ],
  "08": [
    "Two friends discuss how a loved one's reaction affects their confidence.",
    "I feel quite differently about myself depending on how things go between us.",
    "What does their reaction seem to mean to you?",
    "Separate feedback about an action from a global judgement of your worth.",
    "Listen to reasonable concerns and make appropriate repairs.",
    "If acceptance seems to require constant compliance, consider what expectations you would freely choose."
  ],
  "09": [
    "Two friends talk about reconnecting.",
    "I keep wanting to get in touch, but somehow it doesn't happen.",
    "What makes the next step difficult?",
    "Choose a manageable first action, such as a short message.",
    "Ask for information or help if that would reduce a genuine barrier.",
    "Review whether the step helped and respect the other person's decision about contact."
  ]
};
const overrides={
  "21-005": "We never agreed you would be home by then.",
  "21-009": "That message is fake. Anyway, I never sent it.",
  "21-049": "We have only just met, but you should move in with me tomorrow.",
  "21-088": "The whole family agreed. Don’t be difficult.",
  "21-092": "I’ll agree in front of everyone. We’ll discuss your punishment later.",
  "21-093": "I can make your friends think you can’t be trusted.",
  "21-094": "Only ask me what happened. Don’t ask the others.",
  "21-096": "The people everyone trusts refuse to look into what happened because he is so well liked.",
  "21-126": "I arranged the entire celebration myself.",
  "21-127": "Your family says you have to agree, although nobody has told you that directly.",
  "21-129": "That favour isn’t enough. Now I need you to do something else.",
  "21-130": "We remember every time you cancel, but never when your brother cancels.",
  "21-131": "You’re wonderful when our friends are around. Useless when we’re alone.",
  "21-132": "I need you to decide about this family arrangement right now.",
  "21-133": "I’ve brought the whole family into this disagreement without asking you.",
  "21-140": "You’re terrible at remembering things, so your account must be wrong.",
  "21-142": "You’d say that because you’re their friend.",
  "21-145": "Apparently people want us to stop speaking to our families altogether.",
  "21-150": "My decision must be right because I can stop you coming over.",
  "21-154": "This is the newest relationship advice, so it must be right.",
  "21-155": "Someone famous said this is how relationships should be, so there’s nothing to discuss.",
  "21-156": "My favourite celebrity agrees with me, so you must be the problem.",
  "21-173": "You said you hated it, so obviously you hate spending time with me.",
  "21-176": "You started feeling happier after meeting me, so I must have caused it.",
  "21-180": "A friendship is like a contract, so you have to agree to everything I ask.",
  "21-181": "One of your friends lied, so the entire group must be dishonest.",
  "21-182": "Your family is kind, so every member must be kind.",
  "21-189": "I helped you last week, so this lie doesn’t matter.",
  "21-192": "All the couples I know who stayed together forgave everything, so you should forgive everything too."
};
export function interpersonalDraft(record){
 const s=scenarios[String(record.id||'').slice(0,2)]||scenarios['21'];
 const example=overrides[record.id]||record.example;
 const turn=(speaker,text)=>({speaker,text});
 if(example)return {context:'Two friends are trying to understand a difficult exchange with someone close.',example,turns:[turn('Alex',s[1]),turn('Jo','What happened?'),turn('Alex','This is the part I keep thinking about: “'+example+'”'),turn('Jo','What did it mean for the disagreement? Did you get a chance to respond?'),turn('Alex','I want to understand it before deciding what to do.')]};
 return {context:s[0],turns:[turn('Alex',s[1]),turn('Jo',s[2]),turn('Alex','I want to understand what is happening before I decide how to respond.'),turn('Jo','I came across an explanation of '+String(record.title||'this pattern').toLowerCase()+'. We could read it and see whether it helps us make sense of anything here.')]};
}
export function practicalOptions(record){
 const s=scenarios[String(record?.id||'').slice(0,2)]||scenarios['21'];
 return s.slice(3);
}
